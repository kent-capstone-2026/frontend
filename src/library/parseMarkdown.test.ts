/**
 * Run with `bun test`. These are the cases the hand-written parser this replaced got wrong,
 * plus the shapes real Open Library descriptions take.
 */
import { expect, test } from "bun:test";

import { blockLength, linkTarget, parseMarkdown, type Block, type Inline } from "./parseMarkdown";

/** A compact rendering of the tree, so expectations read like the text. */
function inline(nodes: Inline[]): string {
  return nodes
    .map((n) => {
      if (n.kind === "text") return n.text;
      if (n.kind === "break") return "⏎";
      if (n.kind === "code") return `\`${n.text}\``;
      if (n.kind === "link") return `[${inline(n.children)}→${n.url}]`;
      return `<${n.strong ? "b" : ""}${n.italic ? "i" : ""}:${inline(n.children)}>`;
    })
    .join("");
}

function show(blocks: Block[]): string[] {
  return blocks.map((b) => {
    switch (b.kind) {
      case "heading":
        return `h${b.level} ${inline(b.children)}`;
      case "rule":
        return "---";
      case "code":
        return `code ${b.text}`;
      case "quote":
        return `> ${show(b.blocks).join(" | ")}`;
      case "list":
        return `${b.ordered ? `ol@${b.start}` : "ul"} ${b.items.map((item) => `(${show(item).join(" | ")})`).join(" ")}`;
      default:
        return inline(b.children);
    }
  });
}

const parsed = (markdown: string) => show(parseMarkdown(markdown));

test("the start of A Game of Thrones' real description", () => {
  expect(parsed("***A Game of Thrones*** is the inaugural novel by **George R. R. Martin**.\r\n\r\n### Plot Summary\r\n\r\nSet in *Westeros*.")).toEqual([
    "<bi:A Game of Thrones> is the inaugural novel by <b:George R. R. Martin>.",
    "h3 Plot Summary",
    "Set in <i:Westeros>.",
  ]);
});

test("emphasis nests either way round", () => {
  expect(parsed("*a **b** c*")).toEqual(["<i:a <b:b> c>"]);
  expect(parsed("**bold with *nested* italic**")).toEqual(["<b:bold with <i:nested> italic>"]);
});

// Stars inside a word are emphasis in markdown itself ("2*3*4" has an italic 3), so only these hold.
test("underscores inside words and stars with spaces round them are left alone", () => {
  expect(parsed("snake_case_name and 5 * 6 * 7")).toEqual(["snake_case_name and 5 * 6 * 7"]);
});

test("a list item's continuation line stays in its item, in order", () => {
  expect(parsed("- item one\ncontinues here\n- two")).toEqual(["ul (item one continues here) (two)"]);
});

test("lists nest, and numbered ones keep their first number", () => {
  expect(parsed("- two\n  - nested *em*\n\n3. c\n4. d")).toEqual(["ul (two | ul (nested <i:em>))", "ol@3 (c) (d)"]);
});

test("links: inline, by reference, bare and escaped brackets", () => {
  expect(parsed("See [the map][1], [The Two Towers \\[2/2\\]](/works/OL27479W) or https://example.org/x.\n\n[1]: https://example.org/map")).toEqual([
    "See [the map→https://example.org/map], [The Two Towers [2/2]→/works/OL27479W] or [https://example.org/x→https://example.org/x].",
  ]);
});

test("HTML tags go and their words stay; entities become characters", () => {
  expect(parsed("An <i>epic</i> tale &amp; more&#8230;<br>Next line &mdash; done")).toEqual(["An epic tale & more…⏎Next line — done"]);
  expect(parsed("<p>A <b>block</b> of HTML</p>")).toEqual(["A block of HTML"]);
});

test("line breaks: a single newline is a space, two trailing spaces break", () => {
  expect(parsed("line one\nline two  \nline three")).toEqual(["line one line two⏎line three"]);
});

test("quotes, rules, code and both heading styles", () => {
  expect(parsed("Title\n=====\n\n> quoted **words**\n\n---\n\nUse `code` here")).toEqual(["h1 Title", "> quoted <b:words>", "---", "Use `code` here"]);
});

test("plain text with no markdown is one paragraph", () => {
  expect(parsed("Did a poisoned kiss kill the gambling-house proprietor? Cleo and Harry set out to prove it.")).toEqual(["Did a poisoned kiss kill the gambling-house proprietor? Cleo and Harry set out to prove it."]);
  expect(parsed("")).toEqual([]);
});

test("a block's length is the text it shows", () => {
  const [paragraph, list] = parseMarkdown("**Bold** and [a link](https://x.org)\n\n- one\n- two");
  expect(blockLength(paragraph!)).toBe("Bold and a link".length);
  expect(blockLength(list!)).toBe(6);
});

test("only web links open, and site-relative ones go to Open Library", () => {
  expect(linkTarget("/works/OL1W")).toBe("https://openlibrary.org/works/OL1W");
  expect(linkTarget("https://example.org")).toBe("https://example.org");
  expect(linkTarget("javascript:alert(1)")).toBeNull();
  expect(linkTarget("mailto:a@b.c")).toBeNull();
});
