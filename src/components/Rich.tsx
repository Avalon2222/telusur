import { Fragment, type ReactNode } from "react";
import { splitCitations } from "@/lib/cite";
import { normalize, stem } from "@/lib/text";

/** Wraps the words of a text whose stems are among `terms` in <mark>. */
export function Highlight({ text, terms }: { text: string; terms?: string[] }) {
  if (!terms?.length) return <>{text}</>;
  const wanted = new Set(terms);
  const parts = text.split(/([\p{L}\p{N}]+)/u);
  return (
    <>
      {parts.map((part, index) => {
        if (index % 2 === 0 || part.length < 2) return <Fragment key={index}>{part}</Fragment>;
        const key = stem(normalize(part).trim());
        return wanted.has(key) ? <mark key={index}>{part}</mark> : <Fragment key={index}>{part}</Fragment>;
      })}
    </>
  );
}

/** **bold** and citation markers inside one line of an answer. */
function inline(line: string, onCite: (n: number) => void, keyBase: string, citeLabel: string): ReactNode[] {
  const out: ReactNode[] = [];
  line.split(/(\*\*[^*]+\*\*)/g).forEach((piece, index) => {
    const bold = piece.startsWith("**") && piece.endsWith("**") && piece.length > 4;
    const text = bold ? piece.slice(2, -2) : piece;
    const segments = splitCitations(text).map((segment, j) =>
      segment.type === "text" ? (
        <Fragment key={`${keyBase}-${index}-${j}`}>{segment.value}</Fragment>
      ) : (
        <button key={`${keyBase}-${index}-${j}`} type="button" className="cite" onClick={() => onCite(segment.n)} aria-label={`${citeLabel} ${segment.n}`}>
          {segment.n}
        </button>
      ),
    );
    out.push(bold ? <strong key={`${keyBase}-b${index}`}>{segments}</strong> : <Fragment key={`${keyBase}-f${index}`}>{segments}</Fragment>);
  });
  return out;
}

/** The small Markdown subset answers use: paragraphs, lists, bold, citations. */
export function Answer({ text, onCite, citeLabel }: { text: string; onCite: (n: number) => void; citeLabel: string }) {
  const blocks: ReactNode[] = [];
  const lines = text.split("\n");
  let list: { ordered: boolean; items: string[] } | null = null;
  const flush = (key: string) => {
    if (!list) return;
    const items = list.items.map((item, index) => <li key={index}>{inline(item, onCite, `${key}-${index}`, citeLabel)}</li>);
    blocks.push(list.ordered ? <ol key={key}>{items}</ol> : <ul key={key}>{items}</ul>);
    list = null;
  };
  lines.forEach((raw, index) => {
    const line = raw.trim();
    const bullet = line.match(/^[-*•]\s+(.*)$/);
    const numbered = line.match(/^\d+[.)]\s+(.*)$/);
    if (bullet || numbered) {
      const ordered = Boolean(numbered);
      if (list && list.ordered !== ordered) flush(`l${index}`);
      list ??= { ordered, items: [] };
      list.items.push((bullet || numbered)![1]!);
      return;
    }
    flush(`l${index}`);
    if (!line) return;
    blocks.push(<p key={`p${index}`}>{inline(line.replace(/^#+\s*/, ""), onCite, `p${index}`, citeLabel)}</p>);
  });
  flush("end");
  return <div className="answer-text">{blocks}</div>;
}
