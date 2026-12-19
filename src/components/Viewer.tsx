"use client";

import { useEffect, useRef, useState } from "react";
import { findDoc } from "@/data/library";
import { formatDate, type Dict } from "@/lib/i18n";
import type { CustomDoc, Lang } from "@/lib/types";
import { Close, Link } from "./icons";
import { Highlight } from "./Rich";

export type ViewerTarget = { docId: string; ref?: string; terms?: string[]; nonce: number };

type Props = {
  target: ViewerTarget | null;
  customDocs: CustomDoc[];
  lang: Lang;
  tr: Dict;
  onClose: () => void;
};

/** The original document, opened at the cited clause with the clause highlighted. */
export default function Viewer({ target, customDocs, lang, tr, onClose }: Props) {
  const scroller = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!target?.ref) {
      scroller.current?.scrollTo({ top: 0 });
      return;
    }
    // Wait a frame so the new document is laid out before scrolling to the clause.
    const frame = requestAnimationFrame(() => {
      const element = scroller.current?.querySelector<HTMLElement>(`[data-ref="${CSS.escape(target.ref!)}"]`);
      if (!element || !scroller.current) return;
      const top = element.offsetTop - 24;
      scroller.current.scrollTo({ top, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    });
    return () => cancelAnimationFrame(frame);
  }, [target]);

  useEffect(() => setCopied(false), [target]);

  if (!target) {
    return (
      <div className="viewer-empty">
        <div className="paper-stack" aria-hidden="true">
          <span />
          <span />
          <span>
            <i />
            <i className="hl" />
            <i />
            <i className="short" />
          </span>
        </div>
        <h2>{tr.trustTitle}</h2>
        <ol className="trust">
          {tr.trustSteps.map(([title, text], index) => (
            <li key={title}>
              <span className="trust-n">{index + 1}</span>
              <span>
                <strong>{title}.</strong> {text}
              </span>
            </li>
          ))}
        </ol>
        <p className="trust-honest">{tr.trustHonest}</p>
        <p className="muted tiny">{tr.viewerEmpty}</p>
      </div>
    );
  }

  const doc = findDoc(target.docId);
  const custom = doc ? undefined : customDocs.find((item) => item.id === target.docId);

  const copyLink = async () => {
    if (!doc || !target.ref) return;
    const url = new URL(window.location.href);
    url.search = "";
    url.hash = "";
    url.searchParams.set("doc", doc.id);
    url.searchParams.set("c", target.ref.split("#")[1] || "");
    url.searchParams.set("lang", lang);
    try {
      await navigator.clipboard.writeText(url.toString());
      setCopied(true);
    } catch {
      /* clipboard refused: nothing to do */
    }
  };

  return (
    <div className="viewer" key={`${target.docId}-${target.nonce}`}>
      <div className="viewer-bar">
        <span className="viewer-code">{doc ? doc.code : custom?.name}</span>
        <div className="viewer-actions">
          {doc && target.ref ? (
            <button type="button" className="ghost small" onClick={copyLink}>
              <Link width={15} height={15} />
              {copied ? tr.viewerLinkCopied : tr.viewerCopyLink}
            </button>
          ) : null}
          <button type="button" className="icon-button" onClick={onClose} aria-label={tr.viewerClose}>
            <Close />
          </button>
        </div>
      </div>
      <div className="viewer-scroll" ref={scroller}>
        {doc ? (
          <article className="paper" lang={lang}>
            <div className="stamp" aria-hidden="true">
              {tr.viewerStamp}
            </div>
            <header className="paper-head">
              <p className="paper-org">Klinik Pratama Arunika · {doc.kind === "sop" ? tr.kindSop : tr.kindPolicy}</p>
              <h2>{doc.title[lang]}</h2>
              <dl className="paper-meta">
                <div>
                  <dt>No.</dt>
                  <dd>{doc.code}</dd>
                </div>
                <div>
                  <dt>{tr.version}</dt>
                  <dd>{doc.version}</dd>
                </div>
                <div>
                  <dt>{tr.effective}</dt>
                  <dd>{formatDate(doc.effective, lang)}</dd>
                </div>
                <div>
                  <dt>{tr.viewerOwner}</dt>
                  <dd>{doc.owner[lang]}</dd>
                </div>
              </dl>
            </header>
            {doc.clauses.map((clause) => {
              const ref = `${doc.id}#${clause.no}`;
              const active = ref === target.ref;
              return (
                <section key={ref} data-ref={ref} className={active ? "clause active" : "clause"} aria-current={active ? "true" : undefined}>
                  <h3>
                    <span className="clause-no">{clause.no}.</span> {clause.heading[lang]}
                  </h3>
                  <p>{active ? <Highlight text={clause.body[lang]} terms={target.terms} /> : clause.body[lang]}</p>
                </section>
              );
            })}
          </article>
        ) : custom ? (
          <article className="paper custom">
            <header className="paper-head">
              <p className="paper-org">{tr.yourDocs}</p>
              <h2>{custom.name}</h2>
              <p className="paper-sub">{tr.pagesChunks(custom.pages, custom.chunks.length)}</p>
            </header>
            {custom.chunks.map((chunk, index) => {
              const ref = `${custom.id}#${index}`;
              const active = ref === target.ref;
              const newPage = index === 0 || custom.chunks[index - 1]!.page !== chunk.page;
              return (
                <section key={ref} data-ref={ref} className={active ? "clause active" : "clause"}>
                  {newPage ? (
                    <p className="page-mark">
                      {tr.viewerPage} {chunk.page}
                    </p>
                  ) : null}
                  {chunk.text.split(/\n\n+/).map((paragraph, j) => {
                    const [first, ...rest] = paragraph.split("\n");
                    const heading = rest.length && first!.length <= 90 ? first : undefined;
                    const body = heading ? rest.join("\n") : paragraph;
                    return (
                      <div key={j}>
                        {heading ? <h3>{active ? <Highlight text={heading} terms={target.terms} /> : heading}</h3> : null}
                        <p>{active ? <Highlight text={body} terms={target.terms} /> : body}</p>
                      </div>
                    );
                  })}
                </section>
              );
            })}
          </article>
        ) : null}
      </div>
    </div>
  );
}
