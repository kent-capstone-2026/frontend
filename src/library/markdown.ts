/**
 * Parsing for the markdown Open Library writes book descriptions in (rendered by Markdown.tsx).
 * Pure functions, no React, so they can be checked on their own.
 */

export type Block =
  | { kind: "heading"; level: number; text: string }
  | { kind: "rule" }
  | { kind: "list"; ordered: boolean; items: string[] }
  | { kind: "quote"; text: string }
  | { kind: "paragraph"; text: string };

export type Inline =
  | { kind: "text"; text: string }
  | { kind: "link"; url: string; children: Inline[] }
  | { kind: "emphasis"; strong: boolean; italic: boolean; children: Inline[] };

const RULE = /^\s*(?:[-*_]\s*){3,}$/;
const HEADING = /^(#{1,6})\s+(.*?)\s*#*\s*$/;
const ITEM = /^\s*(?:([-*+])|(\d+)[.)])\s+(.*)$/;

/** Split markdown into blocks. Lines in a paragraph join with spaces, as markdown does. */
export function parseBlocks(markdown: string): Block[] {
  const blocks: Block[] = [];
  let paragraph: string[] = [];
  const flush = () => {
    if (paragraph.length) blocks.push({ kind: "paragraph", text: paragraph.join(" ") });
    paragraph = [];
  };
  for (const line of markdown.replace(/\r\n/g, "\n").split("\n")) {
    const last = blocks[blocks.length - 1];
    const heading = HEADING.exec(line);
    const item = ITEM.exec(line);
    if (!line.trim()) {
      flush();
    } else if (RULE.test(line)) {
      flush();
      blocks.push({ kind: "rule" });
    } else if (heading) {
      flush();
      blocks.push({ kind: "heading", level: heading[1]!.length, text: heading[2]! });
    } else if (item) {
      flush();
      const ordered = !item[1];
      if (last?.kind === "list" && last.ordered === ordered) last.items.push(item[3]!);
      else blocks.push({ kind: "list", ordered, items: [item[3]!] });
    } else if (/^\s*>/.test(line)) {
      flush();
      const text = line.replace(/^\s*>\s?/, "");
      if (last?.kind === "quote") last.text += ` ${text}`;
      else blocks.push({ kind: "quote", text });
    } else if (last?.kind === "list" && !paragraph.length && /^\s{2,}\S/.test(line)) {
      // An indented line continues the list item above it.
      last.items[last.items.length - 1] += ` ${line.trim()}`;
    } else {
      paragraph.push(line.trim());
    }
  }
  flush();
  return blocks;
}

// Escapes, links, then emphasis: ***both***, **bold**, *italic* (or with underscores).
const INLINE = /\\([\\`*_{}[\]()#+\-.!>])|\[((?:\\.|[^\]\\])+)\]\(\s*([^)\s]+)(?:\s+"[^"]*")?\s*\)|(\*\*\*|___|\*\*|__|\*|_)(?=\S)([\s\S]*?\S)\4/g;

/** Inline markdown as a tree of text, links and emphasis. */
export function parseInline(text: string): Inline[] {
  const out: Inline[] = [];
  const push = (s: string) => {
    if (!s) return;
    const prev = out[out.length - 1];
    if (prev?.kind === "text") prev.text += s;
    else out.push({ kind: "text", text: s });
  };
  const pattern = new RegExp(INLINE.source, "g");
  let at = 0;
  let m: RegExpExecArray | null;
  while ((m = pattern.exec(text))) {
    const [whole, escaped, linkText, url, marker, inner] = m;
    // An underscore inside a word (snake_case) isn't emphasis.
    if (marker?.startsWith("_") && (/\w/.test(text[m.index - 1] ?? "") || /\w/.test(text[m.index + whole.length] ?? ""))) {
      pattern.lastIndex = m.index + 1;
      continue;
    }
    push(text.slice(at, m.index));
    if (escaped !== undefined) push(escaped);
    else if (linkText !== undefined && url !== undefined) out.push({ kind: "link", url, children: parseInline(linkText) });
    else if (marker && inner !== undefined) out.push({ kind: "emphasis", strong: marker.length >= 2, italic: marker.length !== 2, children: parseInline(inner) });
    at = m.index + whole.length;
  }
  push(text.slice(at));
  return out;
}

/** Where a description link should open: Open Library links are often site-relative. */
export function linkTarget(url: string): string | null {
  const absolute = url.startsWith("/") ? `https://openlibrary.org${url}` : url;
  return /^https?:\/\//i.test(absolute) ? absolute : null;
}
