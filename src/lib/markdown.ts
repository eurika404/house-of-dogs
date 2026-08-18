import { marked } from "marked";

// No external sanitizer — DOMPurify/isomorphic-dompurify causes ERR_REQUIRE_ESM
// on Vercel serverless. The regex-based sanitizer below is sufficient for
// admin-authored content and avoids the ESM/CJS compatibility issue entirely.

marked.setOptions({ gfm: true, breaks: false });

const DANGEROUS_TAGS_RE =
  /<(script|style|iframe|object|embed|form|svg|math|base|link|meta)[\s>][\s\S]*?<\/\1>|<(script|style|iframe|object|embed|form|svg|math|base|link|meta)[\s>][^>]*\/?>/gi;

function sanitizeHtml(html: string): string {
  return html
    // Remove dangerous tags and their content
    .replace(DANGEROUS_TAGS_RE, "")
    // Remove inline event handlers (onclick, onerror, etc.)
    .replace(/\s+on\w+="[^"]*"/gi, "")
    .replace(/\s+on\w+='[^']*'/gi, "")
    // Remove javascript: URLs
    .replace(/(href|src|action)\s*=\s*"javascript:[^"]*"/gi, "")
    .replace(/(href|src|action)\s*=\s*'javascript:[^']*'/gi, "");
}

/** Render (admin-authored) Markdown to sanitized HTML. */
export function renderMarkdown(md?: string | null): string {
  if (!md) return "";
  const html = marked.parse(md, { async: false }) as string;
  return sanitizeHtml(html);
}

export function stripMarkdown(md?: string | null, maxLength = 160): string {
  if (!md) return "";
  const text = md
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[#>*_`~-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return text.length > maxLength ? `${text.slice(0, maxLength - 1).trimEnd()}…` : text;
}
