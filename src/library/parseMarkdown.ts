/**
 * Turns the markdown Open Library writes book descriptions in into a small tree that
 * Markdown.tsx renders. The parsing is `marked`'s (CommonMark with autolinks); this only maps
 * its tokens onto the handful of shapes a description needs and drops the rest, so tables,
 * images and raw HTML degrade to their text. Pure functions, no React.
 */
import { marked, type Token } from "marked";

export type Inline =
  | { kind: "text"; text: string }
  | { kind: "break" }
  | { kind: "code"; text: string }
  | { kind: "link"; url: string; children: Inline[] }
  | { kind: "emphasis"; strong: boolean; italic: boolean; children: Inline[] };

export type Block =
  | { kind: "heading"; level: number; children: Inline[] }
  | { kind: "rule" }
  | { kind: "paragraph"; children: Inline[] }
  | { kind: "code"; text: string }
  | { kind: "quote"; blocks: Block[] }
  | { kind: "list"; ordered: boolean; start: number; items: Block[][] };

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", mdash: "—", ndash: "–", hellip: "…", rsquo: "’", lsquo: "‘", rdquo: "”", ldquo: "“" };

/** "&amp;" and "&#8217;" as the characters they stand for; marked leaves them as written. */
function decodeEntities(text: string): string {
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (whole, name: string) => {
    if (name[0] !== "#") return ENTITIES[name.toLowerCase()] ?? whole;
    const code = name[1]!.toLowerCase() === "x" ? parseInt(name.slice(2), 16) : parseInt(name.slice(1), 10);
    return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : whole;
  });
}

function pushText(out: Inline[], text: string) {
  if (!text) return;
  const last = out[out.length - 1];
  if (last?.kind === "text") last.text += text;
  else out.push({ kind: "text", text });
}

function inlines(tokens: Token[] | undefined): Inline[] {
  const out: Inline[] = [];
  for (const token of tokens ?? []) {
    switch (token.type) {
      case "strong":
      case "em": {
        const children = inlines(token.tokens);
        const only = children.length === 1 ? children[0]! : null;
        // ***both*** arrives as one inside the other; make it a single node.
        if (only?.kind === "emphasis") out.push({ ...only, strong: only.strong || token.type === "strong", italic: only.italic || token.type === "em" });
        else out.push({ kind: "emphasis", strong: token.type === "strong", italic: token.type === "em", children });
        break;
      }
      case "link":
        out.push({ kind: "link", url: token.href, children: inlines(token.tokens) });
        break;
      case "codespan":
        out.push({ kind: "code", text: decodeEntities(token.text) });
        break;
      case "br":
        out.push({ kind: "break" });
        break;
      case "html":
        // Tags are dropped and their contents kept (they arrive as their own text tokens).
        if (/^<br\s*\/?>/i.test(token.text)) out.push({ kind: "break" });
        break;
      case "image":
        pushText(out, decodeEntities(token.text));
        break;
      case "text":
      case "escape":
      case "del":
        // A line break inside a paragraph is a space, as markdown has it.
        if ("tokens" in token && token.tokens?.length) inlines(token.tokens).forEach((node) => (node.kind === "text" ? pushText(out, node.text) : out.push(node)));
        else pushText(out, decodeEntities(token.text).replace(/\s*\n\s*/g, " "));
        break;
      default:
        pushText(out, decodeEntities(token.raw).replace(/\s*\n\s*/g, " "));
    }
  }
  return out;
}

function blocks(tokens: Token[]): Block[] {
  const out: Block[] = [];
  for (const token of tokens) {
    switch (token.type) {
      case "space":
      case "def":
        break;
      case "heading":
        out.push({ kind: "heading", level: token.depth, children: inlines(token.tokens) });
        break;
      case "hr":
        out.push({ kind: "rule" });
        break;
      case "code":
        out.push({ kind: "code", text: token.text });
        break;
      case "blockquote":
        out.push({ kind: "quote", blocks: blocks(token.tokens ?? []) });
        break;
      case "list":
        out.push({
          kind: "list",
          ordered: token.ordered,
          start: typeof token.start === "number" ? token.start : 1,
          items: (token.items as { tokens: Token[] }[]).map((item) => blocks(item.tokens)),
        });
        break;
      case "html": {
        // A block of raw HTML: show its words, not its tags.
        const text = decodeEntities(token.text.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
        if (text) out.push({ kind: "paragraph", children: [{ kind: "text", text }] });
        break;
      }
      case "paragraph":
      case "text": {
        const children = inlines("tokens" in token && token.tokens?.length ? token.tokens : [{ type: "text", raw: token.raw, text: token.text } as Token]);
        if (children.length) out.push({ kind: "paragraph", children });
        break;
      }
      default: {
        // Tables and anything else a description shouldn't have: its text as written.
        const text = token.raw.trim();
        if (text) out.push({ kind: "paragraph", children: [{ kind: "text", text }] });
      }
    }
  }
  return out;
}

/** Markdown as blocks, in order. */
export function parseMarkdown(markdown: string): Block[] {
  return blocks(marked.lexer(markdown, { gfm: true }));
}

function inlineLength(nodes: Inline[]): number {
  return nodes.reduce((sum, node) => sum + (node.kind === "text" || node.kind === "code" ? node.text.length : node.kind === "break" ? 1 : inlineLength(node.children)), 0);
}

/** Roughly how many characters a block shows, for deciding how much fits before "Read more". */
export function blockLength(block: Block): number {
  switch (block.kind) {
    case "rule":
      return 0;
    case "code":
      return block.text.length;
    case "quote":
      return block.blocks.reduce((sum, b) => sum + blockLength(b), 0);
    case "list":
      return block.items.reduce((sum, item) => sum + item.reduce((s, b) => s + blockLength(b), 0), 0);
    default:
      return inlineLength(block.children);
  }
}

/** Where a description link should open: Open Library links are often site-relative. */
export function linkTarget(url: string): string | null {
  const absolute = url.startsWith("/") ? `https://openlibrary.org${url}` : url;
  return /^https?:\/\//i.test(absolute) ? absolute : null;
}
