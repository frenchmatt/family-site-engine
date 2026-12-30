import { describe, expect, it } from "vitest";
import { docKind, renderMarkdown, renderPlainText } from "../src/doc-view";

describe("document viewer kinds", () => {
  it("keeps images on the image path and classifies other proofs", () => {
    expect(docKind("/data/images/example-record.jpg")).toBe("image");
    expect(docKind("/data/docs/example-record.pdf")).toBe("pdf");
    expect(docKind("/data/docs/example-page.html")).toBe("html");
    expect(docKind("/data/docs/example-note.md")).toBe("markdown");
    expect(docKind("/data/docs/example-note.txt")).toBe("text");
  });

  it("renders markdown and plain text without raw HTML", () => {
    expect(renderMarkdown("# Example\n\nA **note** with <tag>.")).toContain("<h1>Example</h1>");
    expect(renderMarkdown("A **note** with <tag>.")).toContain("<strong>note</strong>");
    expect(renderMarkdown("A **note** with <tag>.")).toContain("&lt;tag&gt;");
    expect(renderPlainText("<script>alert(1)</script>")).toBe("<pre>&lt;script&gt;alert(1)&lt;/script&gt;</pre>");
  });
});
