/**
 * Renders the markdown Open Library writes book descriptions in (parsed by markdown.ts):
 * paragraphs, headings, lists, quotes, rules, **bold**, *italic* and links, in the design
 * system's type. Deliberately small: descriptions don't use tables, images or code, and this
 * way there's no dependency to keep up to date. Long text collapses behind "Read more".
 */
import * as WebBrowser from "expo-web-browser";
import { useState, type ReactNode } from "react";
import { Pressable, View, type StyleProp, type TextStyle } from "react-native";

import { Text, useTheme } from "@/ui";

import { linkTarget, parseBlocks, parseInline, type Inline } from "./markdown";

type InlineStyle = { link: string; bold: string };

function renderInline(nodes: Inline[], t: InlineStyle, key: string): ReactNode[] {
  return nodes.map((node, i) => {
    const k = `${key}.${i}`;
    if (node.kind === "text") return node.text;
    if (node.kind === "link") {
      const url = linkTarget(node.url);
      return (
        <Text key={k} accessibilityRole="link" onPress={url ? () => WebBrowser.openBrowserAsync(url) : undefined} style={{ color: t.link, textDecorationLine: "underline" }}>
          {renderInline(node.children, t, k)}
        </Text>
      );
    }
    const style: StyleProp<TextStyle> = [node.strong ? { fontFamily: t.bold } : null, node.italic ? { fontStyle: "italic" } : null];
    return <Text key={k} style={style}>{renderInline(node.children, t, k)}</Text>;
  });
}

export function Markdown({ text, collapsedBlocks = 3, style }: { text: string; collapsedBlocks?: number; style?: StyleProp<TextStyle> }) {
  const t = useTheme();
  const [expanded, setExpanded] = useState(false);
  const inline: InlineStyle = { link: t.colors.text.link, bold: t.font("body", "semibold") };
  const blocks = parseBlocks(text);
  const shown = expanded ? blocks : blocks.slice(0, collapsedBlocks);
  // Don't end the short version on a heading or rule with nothing under it.
  while (!expanded && shown.length > 1 && (shown[shown.length - 1]!.kind === "heading" || shown[shown.length - 1]!.kind === "rule")) shown.pop();
  const body: StyleProp<TextStyle> = [{ fontSize: 15, lineHeight: 23 }, style];
  const words = (s: string, key: string) => renderInline(parseInline(s), inline, key);

  return (
    <View style={{ gap: 12 }}>
      {shown.map((block, i) => {
        const key = `b${i}`;
        switch (block.kind) {
          case "heading":
            return (
              <Text key={key} variant={block.level <= 2 ? "h3" : "label"} style={block.level <= 2 ? { fontSize: 18, lineHeight: 23, marginTop: 4 } : { marginTop: 4 }}>
                {words(block.text, key)}
              </Text>
            );
          case "rule":
            return <View key={key} style={{ height: 1, backgroundColor: t.colors.border.subtle, marginVertical: 4 }} />;
          case "list":
            return (
              <View key={key} style={{ gap: 6 }}>
                {block.items.map((item, j) => (
                  <View key={j} style={{ flexDirection: "row", gap: 8 }}>
                    <Text style={[body, { minWidth: 14 }]} color="muted">{block.ordered ? `${j + 1}.` : "•"}</Text>
                    <Text style={[body, { flex: 1 }]}>{words(item, `${key}.${j}`)}</Text>
                  </View>
                ))}
              </View>
            );
          case "quote":
            return (
              <View key={key} style={{ borderLeftWidth: 3, borderLeftColor: t.colors.border.default, paddingLeft: 12 }}>
                <Text style={[body, { fontStyle: "italic" }]} color="muted">{words(block.text, key)}</Text>
              </View>
            );
          default:
            return <Text key={key} style={body}>{words(block.text, key)}</Text>;
        }
      })}
      {blocks.length > shown.length || (expanded && blocks.length > collapsedBlocks) ? (
        <Pressable accessibilityRole="button" accessibilityState={{ expanded }} onPress={() => setExpanded(!expanded)} style={{ alignSelf: "flex-start", minHeight: 28, justifyContent: "center" }}>
          <Text variant="label" color="link">{expanded ? "Show less" : "Read more"}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}
