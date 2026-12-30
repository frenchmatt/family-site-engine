export type DocKind = "image" | "pdf" | "html" | "markdown" | "text";

export function docKind(src: string): DocKind {
  const path = src.split("?")[0]?.split("#")[0]?.toLowerCase() ?? "";
  if (/\.(png|jpe?g|gif|webp|svg)$/.test(path)) return "image";
  if (path.endsWith(".pdf")) return "pdf";
  if (/\.html?$/.test(path)) return "html";
  if (/\.(md|markdown)$/.test(path)) return "markdown";
  return "text";
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function inlineMarkdown(value: string): string {
  return escapeHtml(value)
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/\*([^*]+)\*/g, "<em>$1</em>")
    .replace(/\[([^\]]+)\]\((https:\/\/[^)\s]+)\)/g, '<a href="$2" rel="noreferrer">$1</a>');
}

export function renderMarkdown(source: string): string {
  const lines = source.replace(/\r\n/g, "\n").split("\n");
  const html: string[] = [];
  let list: string[] = [];
  const flushList = () => {
    if (!list.length) return;
    html.push(`<ul>${list.map((item) => `<li>${item}</li>`).join("")}</ul>`);
    list = [];
  };
  for (const line of lines) {
    const heading = line.match(/^(#{1,3})\s+(.*)$/);
    if (heading) {
      flushList();
      const level = heading[1]!.length;
      html.push(`<h${level}>${inlineMarkdown(heading[2] ?? "")}</h${level}>`);
      continue;
    }
    const item = line.match(/^\s*[-*]\s+(.*)$/);
    if (item) {
      list.push(inlineMarkdown(item[1] ?? ""));
      continue;
    }
    flushList();
    if (!line.trim()) continue;
    html.push(`<p>${inlineMarkdown(line)}</p>`);
  }
  flushList();
  return html.join("");
}

export function renderPlainText(source: string): string {
  return `<pre>${escapeHtml(source)}</pre>`;
}
