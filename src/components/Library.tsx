"use client";

import { useRef, useState, type DragEvent } from "react";
import { product } from "@/data/clinic";
import { clauseCount, library } from "@/data/library";
import { chunkPages, makeDocId, textPages } from "@/lib/chunk";
import type { Dict } from "@/lib/i18n";
import { MAX_PDF_BYTES } from "@/lib/pdf";
import type { CustomDoc, Lang } from "@/lib/types";
import { Check, Doc, Trash, Upload } from "./icons";

type Props = {
  lang: Lang;
  tr: Dict;
  scope: string[];
  setScope: (ids: string[]) => void;
  customDocs: CustomDoc[];
  onAddDoc: (doc: CustomDoc) => void;
  onRemoveDoc: (id: string) => void;
  onOpen: (docId: string) => void;
  openDocId?: string;
};

export default function Library({ lang, tr, scope, setScope, customDocs, onAddDoc, onRemoveDoc, onOpen, openDocId }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const allIds = [...library.map((doc) => doc.id), ...customDocs.map((doc) => doc.id)];

  const toggle = (id: string) => setScope(scope.includes(id) ? scope.filter((item) => item !== id) : [...scope, id]);

  async function addFile(file: File) {
    setError(null);
    const base = (file.name.replace(/\.[^.]+$/, "") || file.name).replace(/[-_]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 80);
    const name = base.charAt(0).toUpperCase() + base.slice(1);
    const isPdf = file.type === "application/pdf" || /\.pdf$/i.test(file.name);
    const isText = /^text\//.test(file.type) || /\.(txt|md|markdown)$/i.test(file.name);
    if (!isPdf && !isText) return setError(tr.badType);
    if (file.size > MAX_PDF_BYTES) return setError(tr.tooBig);
    try {
      setBusy(tr.reading(0, 1));
      let pages: { page: number; text: string }[];
      if (isPdf) {
        const { readPdf } = await import("@/lib/pdf");
        pages = await readPdf(file, (done, total) => setBusy(tr.reading(done, total)));
      } else {
        pages = textPages(await file.text());
      }
      const chunks = chunkPages(pages);
      if (!chunks.length) {
        setError(tr.noText);
        return;
      }
      onAddDoc({ id: makeDocId(file.name), name, pages: Math.max(1, pages.length), added: new Date().toISOString(), chunks });
    } catch {
      setError(tr.readFailed);
    } finally {
      setBusy(null);
      if (input.current) input.current.value = "";
    }
  }

  const onDrop = (event: DragEvent) => {
    event.preventDefault();
    setDragging(false);
    const file = event.dataTransfer.files?.[0];
    if (file) void addFile(file);
  };

  return (
    <div className="library">
      <div className="library-head">
        <h2>{tr.libraryTitle}</h2>
        <div className="library-sub">
          <p className="muted small">{tr.libraryStats(library.length, clauseCount)}</p>
          <div className="scope-buttons" role="group" aria-label={tr.searchIn}>
          <button type="button" className="link-button" onClick={() => setScope(allIds)} disabled={scope.length === allIds.length}>
            {tr.allDocs}
          </button>
          <button type="button" className="link-button" onClick={() => setScope([])} disabled={!scope.length}>
            {tr.noneDocs}
          </button>
          </div>
        </div>
      </div>

      <ul className="doc-list">
        {library.map((doc) => {
          const on = scope.includes(doc.id);
          return (
            <li key={doc.id} className={openDocId === doc.id ? "doc-item open" : "doc-item"}>
              <button type="button" className={on ? "check on" : "check"} role="checkbox" aria-checked={on} aria-label={`${tr.searchIn}: ${doc.title[lang]}`} onClick={() => toggle(doc.id)}>
                {on ? <Check width={13} height={13} strokeWidth={2.6} /> : null}
              </button>
              <button type="button" className="doc-open" onClick={() => onOpen(doc.id)}>
                <span className="doc-code">{doc.code}</span>
                <span className="doc-title">{doc.title[lang]}</span>
                <span className="doc-owner">
                  {doc.owner[lang]} · v{doc.version}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <div className="your-docs">
        <h3>{tr.yourDocs}</h3>
        {customDocs.length ? (
          <ul className="doc-list">
            {customDocs.map((doc) => {
              const on = scope.includes(doc.id);
              return (
                <li key={doc.id} className={openDocId === doc.id ? "doc-item open" : "doc-item"}>
                  <button type="button" className={on ? "check on" : "check"} role="checkbox" aria-checked={on} aria-label={`${tr.searchIn}: ${doc.name}`} onClick={() => toggle(doc.id)}>
                    {on ? <Check width={13} height={13} strokeWidth={2.6} /> : null}
                  </button>
                  <button type="button" className="doc-open" onClick={() => onOpen(doc.id)}>
                    <span className="doc-code">
                      <Doc width={13} height={13} /> {tr.pagesChunks(doc.pages, doc.chunks.length)}
                    </span>
                    <span className="doc-title">{doc.name}</span>
                  </button>
                  <button type="button" className="icon-button subtle" onClick={() => onRemoveDoc(doc.id)} aria-label={`${tr.remove} ${doc.name}`}>
                    <Trash width={16} height={16} />
                  </button>
                </li>
              );
            })}
          </ul>
        ) : null}

        <div
          className={dragging ? "dropzone dragging" : "dropzone"}
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
        >
          <Upload width={20} height={20} />
          {busy ? (
            <p className="drop-busy" role="status">
              {busy}
            </p>
          ) : (
            <p>
              {tr.dropTitle} {tr.dropOr}{" "}
              <button type="button" className="link-button" onClick={() => input.current?.click()}>
                {tr.dropPick}
              </button>
            </p>
          )}
          <p className="muted tiny">{tr.dropLimit}</p>
          <input
            ref={input}
            type="file"
            hidden
            accept=".pdf,.txt,.md,.markdown,application/pdf,text/plain,text/markdown"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) void addFile(file);
            }}
          />
        </div>
        {error ? (
          <p className="drop-error" role="alert">
            {error}
          </p>
        ) : null}
        <a className="sample-link" href={lang === "id" ? "/contoh/panduan-karyawan-baru.pdf" : "/contoh/new-staff-handbook.pdf"} download>
          {tr.samplePdf} ↓
        </a>
        <p className="muted tiny privacy">{tr.yourDocsNote}</p>
      </div>

      <p className="credits tiny">
        {tr.footerBuilt}{" "}
        <a href={product.agencyUrl} target="_blank" rel="noopener">
          {product.agency}
        </a>{" "}
        ·{" "}
        <a href={product.repo} target="_blank" rel="noopener">
          {tr.footerCode}
        </a>
      </p>
    </div>
  );
}
