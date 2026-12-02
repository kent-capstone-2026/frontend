/**
 * Renders a book description written in markdown (parsed by parseMarkdown.ts, which uses
 * `marked`) in the design system's type: paragraphs, headings, nested lists, quotes, rules,
 * **bold**, *italic*, `code` and links. Long text collapses behind "Read more".
 */
import * as WebBrowser from "expo-web-browser";
import { useMemo, useState, type ReactNode } from "react";
import { Pressable, View, type StyleProp, type TextStyle } from "react-native";

import { Text, useTheme } from "@/ui";

import { blockLength, linkTarget, parseMarkdown, type Block, type Inline } from "./parseMarkdown";

/** About this many characters show before "Read more"; a first paragraph longer than that is cut to COLLAPSED_LINES. */
const COLLAPSED_LENGTH = 600;
const COLLAPSED_LINES = 9;

type Look = { link: string; bold: string; mono: string; codeBackground: string; rule: string; quote: string; body: StyleProp<TextStyle> };

function renderInline(nodes: Inline[], look: Look, key: string): ReactNode[] {
  return nodes.map((node, i) => {
    const k = `${key}.${i}`;
    switch (node.kind) {
      case "text":
        return node.text;
      case "break":
        return "\n";
      case "code":
        return <Text key={k} style={{ fontFamily: look.mono, fontSize: 13, backgroundColor: look.codeBackground }}>{node.text}</Text>;
      case "link": {
        const url = linkTarget(node.url);
        // A link we won't open (not a web address) reads as plain text.
        if (!url) return <Text key={k}>{renderInline(node.children, look, k)}</Text>;
        return (
          <Text key={k} accessibilityRole="link" onPress={() => WebBrowser.openBrowserAsync(url)} style={{ color: look.link, textDecorationLine: "underline" }}>
            {renderInline(node.children, look, k)}
          </Text>
        );
      }
      default:
        return (
          <Text key={k} style={[node.strong ? { fontFamily: look.bold } : null, node.italic ? { fontStyle: "italic" } : null]}>
            {renderInline(node.children, look, k)}
          </Text>
        );
    }
  });
}

function renderBlocks(blocks: Block[], look: Look, key: string, lines?: number): ReactNode[] {
  return blocks.map((block, i) => {
    const k = `${key}.${i}`;
    switch (block.kind) {
      case "heading":
        return (
          <Text key={k} variant={block.level <= 2 ? "h3" : "label"} style={block.level <= 2 ? { fontSize: 18, lineHeight: 23, marginTop: 4 } : { marginTop: 4 }}>
            {renderInline(block.children, look, k)}
          </Text>
        );
      case "rule":
        return <View key={k} style={{ height: 1, backgroundColor: look.rule, marginVertical: 4 }} />;
      case "code":
        return <Text key={k} style={{ fontFamily: look.mono, fontSize: 13, lineHeight: 20, backgroundColor: look.codeBackground, padding: 10, borderRadius: 8 }}>{block.text}</Text>;
      case "quote":
        return (
          <View key={k} style={{ borderLeftWidth: 3, borderLeftColor: look.quote, paddingLeft: 12, gap: 8 }}>
            {renderBlocks(block.blocks, { ...look, body: [look.body, { fontStyle: "italic" }] }, k)}
          </View>
        );
      case "list":
        return (
          <View key={k} style={{ gap: 6 }}>
            {block.items.map((item, j) => (
              <View key={j} style={{ flexDirection: "row", gap: 8 }}>
                <Text style={[look.body, { minWidth: 14 }]} color="muted">{block.ordered ? `${block.start + j}.` : "•"}</Text>
                <View style={{ flex: 1, gap: 6 }}>{renderBlocks(item, look, `${k}.${j}`)}</View>
              </View>
            ))}
          </View>
        );
      default:
        return <Text key={k} style={look.body} numberOfLines={lines}>{renderInline(block.children, look, k)}</Text>;
    }
  });
}

/** The blocks that fit before "Read more": at least one, and never ending on a heading or rule. */
function opening(blocks: Block[]): Block[] {
  const shown: Block[] = [];
  let length = 0;
  for (const block of blocks) {
    length += blockLength(block);
    if (shown.length && length > COLLAPSED_LENGTH) break;
    shown.push(block);
  }
  while (shown.length > 1 && (shown[shown.length - 1]!.kind === "heading" || shown[shown.length - 1]!.kind === "rule")) shown.pop();
  return shown;
}

export function Markdown({ text, style }: { text: string; style?: StyleProp<TextStyle> }) {
  const t = useTheme();
  const [expanded, setExpanded] = useState(false);
  const blocks = useMemo(() => parseMarkdown(text), [text]);
  const short = useMemo(() => opening(blocks), [blocks]);
  // One long paragraph, as most descriptions are, has no later block to hide: clip its lines.
  const clipped = short.length === 1 && short[0]!.kind === "paragraph" && blockLength(short[0]!) > COLLAPSED_LENGTH;
  const collapsible = short.length < blocks.length || clipped;
  const look: Look = {
    link: t.colors.text.link,
    bold: t.font("body", "semibold"),
    mono: t.font("mono", "regular"),
    codeBackground: t.colors.surface.sunken,
    rule: t.colors.border.subtle,
    quote: t.colors.border.default,
    body: [{ fontSize: 15, lineHeight: 23 }, style],
  };

  return (
    <View style={{ gap: 12 }}>
      {renderBlocks(expanded ? blocks : short, look, "b", !expanded && clipped ? COLLAPSED_LINES : undefined)}
      {collapsible ? (
        <Pressable accessibilityRole="button" accessibilityState={{ expanded }} onPress={() => setExpanded(!expanded)} style={{ alignSelf: "flex-start", minHeight: 28, justifyContent: "center" }}>
          <Text variant="label" color="link">{expanded ? "Show less" : "Read more"}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}
