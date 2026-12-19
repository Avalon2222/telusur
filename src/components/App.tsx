"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { clinic, product } from "@/data/clinic";
import { clausePassage, clauseCount, library, resolveRef } from "@/data/library";
import { honestyProbe, roles } from "@/data/questions";
import { t } from "@/lib/i18n";
import { quickAnswer } from "@/lib/quick";
import { customPassage, search, type SearchResult } from "@/lib/search";
import { contactFor } from "@/lib/sources";
import { detectLang } from "@/lib/text";
import type { AskReply, AskRequest, CustomDoc, Lang, Passage, SourceIn } from "@/lib/types";
import { Alert, Close, Doc, Logo, Plus, Send } from "./icons";
import Library from "./Library";
import AssistantTurn, { type Assistant, type Turn } from "./Turn";
import Viewer, { type ViewerTarget } from "./Viewer";

const STORE_KEY = "telusur:v1";
const LANG_KEY = "telusur:lang";

type Props = { initialLang?: Lang; openDoc?: string; openClause?: string };

let counter = 0;
const nextId = () => `t${Date.now().toString(36)}${(counter++).toString(36)}`;

function loadDocs(): CustomDoc[] {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    const parsed = raw ? (JSON.parse(raw) as { docs?: CustomDoc[] }) : null;
    return Array.isArray(parsed?.docs) ? parsed.docs.filter((doc) => doc && typeof doc.id === "string" && Array.isArray(doc.chunks)) : [];
  } catch {
    return [];
  }
}

function saveDocs(docs: CustomDoc[]) {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify({ docs }));
  } catch {
    // Too big for storage: the documents still work until the page is closed.
  }
}

/** A passage again, in another language (clinic clauses exist in both). */
function inLang(passage: Passage, lang: Lang, customDocs: CustomDoc[]): Passage {
  if (passage.custom) {
    const doc = customDocs.find((item) => item.id === passage.docId);
    const index = Number(passage.ref.split("#")[1]);
    return doc && doc.chunks[index] ? customPassage(doc, index, lang) : passage;
  }
  const found = resolveRef(passage.ref);
  return found ? clausePassage(found.doc, found.clauseIndex, lang) : passage;
}

export default function App({ initialLang, openDoc, openClause }: Props) {
  const [lang, setLangState] = useState<Lang>(initialLang ?? "id");
  const [customDocs, setCustomDocs] = useState<CustomDoc[]>([]);
  const [scope, setScope] = useState<string[]>(() => library.map((doc) => doc.id));
  const [turns, setTurns] = useState<Turn[]>([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [viewer, setViewer] = useState<ViewerTarget | null>(null);
  const [drawer, setDrawer] = useState(false);
  const [sheet, setSheet] = useState(false);
  const [role, setRole] = useState(roles[0]!.id);
  const [toast, setToast] = useState<string | null>(null);
  const log = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  const tr = t(lang);

  /* ---------- first load: language, saved documents, deep link ---------- */
  useEffect(() => {
    if (!initialLang) {
      let stored: string | null = null;
      try {
        stored = localStorage.getItem(LANG_KEY);
      } catch {
        /* storage blocked */
      }
      const browser = navigator.languages?.some((item) => item.toLowerCase().startsWith("id")) ? "id" : "en";
      const chosen = stored === "id" || stored === "en" ? stored : browser;
      if (chosen !== "id") setLangState(chosen);
    }
    const docs = loadDocs();
    if (docs.length) {
      setCustomDocs(docs);
      setScope((current) => [...current, ...docs.map((doc) => doc.id)]);
    }
    if (openDoc && library.some((doc) => doc.id === openDoc)) {
      setViewer({ docId: openDoc, ref: openClause ? `${openDoc}#${openClause}` : undefined, nonce: Date.now() });
      if (window.matchMedia("(max-width: 1099px)").matches) setSheet(true);
    }
  }, [initialLang, openDoc, openClause]);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = (next: Lang) => {
    setLangState(next);
    try {
      localStorage.setItem(LANG_KEY, next);
    } catch {
      /* storage blocked */
    }
    const url = new URL(window.location.href);
    if (url.searchParams.has("lang")) {
      url.searchParams.set("lang", next);
      window.history.replaceState(null, "", url);
    }
  };

  /* ---------- scrolling the conversation ---------- */
  useEffect(() => {
    const element = log.current;
    if (!element) return;
    element.scrollTo({ top: element.scrollHeight, behavior: turns.length > 2 ? "smooth" : "auto" });
  }, [turns]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(timer);
  }, [toast]);

  /* ---------- the viewer ---------- */
  const isNarrow = () => window.matchMedia("(max-width: 1099px)").matches;

  const openPassage = useCallback((passage: Passage, terms: string[]) => {
    setViewer({ docId: passage.docId, ref: passage.ref, terms, nonce: Date.now() });
    if (isNarrow()) setSheet(true);
  }, []);

  const openDocument = (docId: string) => {
    setViewer({ docId, nonce: Date.now() });
    setDrawer(false);
    if (isNarrow()) setSheet(true);
  };

  useEffect(() => {
    if (!sheet && !drawer) return;
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") {
        setSheet(false);
        setDrawer(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [sheet, drawer]);

  /* ---------- documents the visitor adds ---------- */
  const addDoc = (doc: CustomDoc) => {
    setCustomDocs((current) => {
      const next = [...current, doc];
      saveDocs(next);
      return next;
    });
    setScope((current) => [...current, doc.id]);
    setToast(`${doc.name}: ${tr.added}`);
  };

  const removeDoc = (id: string) => {
    setCustomDocs((current) => {
      const next = current.filter((doc) => doc.id !== id);
      saveDocs(next);
      return next;
    });
    setScope((current) => current.filter((item) => item !== id));
    setViewer((current) => (current?.docId === id ? null : current));
  };

  const searchScope = useMemo(
    () => ({ clinicDocs: scope.filter((id) => library.some((doc) => doc.id === id)), customDocs: customDocs.filter((doc) => scope.includes(doc.id)) }),
    [scope, customDocs],
  );

  /* ---------- asking ---------- */
  const update = (id: string, patch: Partial<Assistant>) =>
    setTurns((current) => current.map((turn) => (turn.id === id && turn.role === "assistant" ? { ...turn, ...patch } : turn)));

  async function ask(question: string) {
    const text = question.trim();
    if (!text || busy || !scope.length) return;
    setBusy(true);
    setDraft("");
    const started = performance.now();
    const replyLang = detectLang(text) ?? lang;
    const previous = [...turns].reverse().find((turn) => turn.role === "user");
    const id = nextId();
    setTurns((current) => [...current, { id: nextId(), role: "user", text }, { id, role: "assistant", question: text, status: "search", passages: [] }]);

    const result: SearchResult = search(text, searchScope, replyLang, previous?.role === "user" ? previous.text : "");
    // Let the search step register on screen; the search itself takes a few milliseconds.
    await new Promise((resolve) => setTimeout(resolve, 420));
    const passages: Passage[] = result.hits.map(({ score: _score, matched: _matched, ...passage }) => passage);
    update(id, { status: "write", search: result, passages });

    const sources: SourceIn[] = passages.map((passage) =>
      passage.custom ? { ref: passage.ref, docLabel: passage.docLabel, docTitle: passage.docTitle, where: passage.where, text: passage.text } : { ref: passage.ref },
    );
    const history = turns
      .slice(-4)
      .map((turn) => (turn.role === "user" ? { role: "user" as const, content: turn.text } : { role: "assistant" as const, content: turn.reply?.answer || "" }))
      .filter((turn) => turn.content);
    const body: AskRequest = { question: text, lang, history, sources, found: result.found, coverage: result.coverage };

    let reply: AskReply;
    let offline: Assistant["offline"];
    try {
      const response = await fetch("/api/ask", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      if (!response.ok) {
        offline = response.status === 429 ? "rate" : "net";
        throw new Error(String(response.status));
      }
      reply = (await response.json()) as AskReply;
    } catch {
      offline ??= "net";
      reply = { ...quickAnswer(text, passages, result.found, replyLang, contactFor(passages, replyLang, result.coverage)), lang: replyLang };
    }

    const answerLang = reply.lang ?? replyLang;
    update(id, {
      status: "done",
      reply,
      offline,
      passages: passages.map((passage) => inLang(passage, answerLang, customDocs)),
      ms: performance.now() - started,
    });
    setBusy(false);

    // On a wide screen, open the first source right away.
    const first = reply.cited[0] ? passages[reply.cited[0] - 1] : undefined;
    if (first && !isNarrow()) setViewer({ docId: first.docId, ref: first.ref, terms: result.terms, nonce: Date.now() });
    if (!isNarrow()) field.current?.focus();
  }

  const submit = (event: FormEvent) => {
    event.preventDefault();
    void ask(draft);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      void ask(draft);
    }
  };

  useEffect(() => {
    const element = field.current;
    if (!element) return;
    element.style.height = "auto";
    element.style.height = `${Math.min(element.scrollHeight, 160)}px`;
  }, [draft]);

  const totalDocs = library.length + customDocs.length;
  const scopeLabel = !scope.length ? tr.scopeNone : scope.length === totalDocs ? tr.scopeAll(totalDocs) : tr.scopeSome(scope.length);
  const activeRole = roles.find((item) => item.id === role) ?? roles[0]!;

  return (
    <div className="app">
      <div className="concept-bar">
        <span>
          {tr.conceptBar}{" "}
          <a href={product.agencyUrl} target="_blank" rel="noopener">
            {product.agency}
          </a>
          <span className="hide-sm"> · {tr.conceptNote}</span>
        </span>
      </div>

      <header className="topbar">
        <button type="button" className="icon-button only-narrow" onClick={() => setDrawer(true)} aria-label={tr.libraryButton} aria-expanded={drawer}>
          <Doc />
        </button>
        <a className="brand" href="/" aria-label="Telusur">
          <Logo />
          <span className="brand-name">Telusur</span>
        </a>
        <span className="brand-for hide-sm">
          {tr.forClinic} <strong>{clinic.name}</strong> <span className="pill">{tr.fictional}</span>
        </span>
        <span className="spacer" />
        {turns.length ? (
          <button type="button" className="ghost small new-chat" onClick={() => setTurns([])} disabled={busy}>
            <Plus width={15} height={15} />
            <span className="hide-sm">{tr.newChat}</span>
          </button>
        ) : null}
        <div className="lang-switch" role="group" aria-label={tr.langLabel}>
          <button type="button" aria-pressed={lang === "en"} onClick={() => setLang("en")}>
            ENG
          </button>
          <span aria-hidden="true">|</span>
          <button type="button" aria-pressed={lang === "id"} onClick={() => setLang("id")}>
            ID
          </button>
        </div>
      </header>

      <div className="workspace">
        <aside className={drawer ? "pane-library open" : "pane-library"} aria-label={tr.libraryTitle}>
          <div className="drawer-head only-narrow">
            <span>{tr.libraryTitle}</span>
            <button type="button" className="icon-button" onClick={() => setDrawer(false)} aria-label={tr.viewerClose}>
              <Close />
            </button>
          </div>
          <Library
            lang={lang}
            tr={tr}
            scope={scope}
            setScope={setScope}
            customDocs={customDocs}
            onAddDoc={addDoc}
            onRemoveDoc={removeDoc}
            onOpen={openDocument}
            openDocId={viewer?.docId}
          />
        </aside>
        {drawer ? <button type="button" className="scrim only-narrow" aria-label={tr.viewerClose} onClick={() => setDrawer(false)} /> : null}

        <main className="pane-chat">
          <div className="log" ref={log}>
            {!turns.length ? (
              <section className="hero">
                <p className="kicker">{tr.heroKicker}</p>
                <h1>{tr.heroTitle}</h1>
                <p className="lede">{tr.heroText(library.length, clauseCount)}</p>

                <div className="starter">
                  <div className="role-tabs" role="tablist" aria-label={tr.askAs}>
                    <span className="role-label">{tr.askAs}</span>
                    {roles.map((item) => (
                      <button key={item.id} type="button" role="tab" aria-selected={item.id === role} className={item.id === role ? "role on" : "role"} onClick={() => setRole(item.id)}>
                        {item.label[lang]}
                      </button>
                    ))}
                  </div>
                  <ul className="starter-list" role="tabpanel">
                    {activeRole.questions.map((question) => (
                      <li key={question.q.id}>
                        <button type="button" onClick={() => ask(question.q[lang])} disabled={busy}>
                          <span>{question.q[lang]}</span>
                          <Send width={16} height={16} />
                        </button>
                      </li>
                    ))}
                  </ul>
                  <button type="button" className="honesty" onClick={() => ask(honestyProbe[lang])} disabled={busy}>
                    <Alert width={16} height={16} />
                    <span>
                      <strong>{tr.honesty}:</strong> “{honestyProbe[lang]}”
                      <small>{tr.honestyNote}</small>
                    </span>
                  </button>
                </div>
              </section>
            ) : (
              <div className="turns">
                {turns.map((turn) =>
                  turn.role === "user" ? (
                    <div key={turn.id} className="turn user">
                      <p>{turn.text}</p>
                    </div>
                  ) : (
                    <AssistantTurn key={turn.id} turn={turn} tr={tr} onCite={openPassage} />
                  ),
                )}
              </div>
            )}
          </div>

          <form className="composer" onSubmit={submit}>
            <div className="composer-box">
              <textarea
                ref={field}
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={onKeyDown}
                rows={1}
                maxLength={500}
                placeholder={scope.length ? tr.placeholder : tr.placeholderNone}
                aria-label={tr.placeholder}
                disabled={!scope.length}
                enterKeyHint="send"
              />
              <button type="submit" className="send" disabled={busy || !draft.trim() || !scope.length} aria-label={tr.send}>
                <Send />
              </button>
            </div>
            <div className="composer-meta">
              <button type="button" className="scope-chip" onClick={() => setDrawer(true)}>
                {tr.searchIn}: <strong>{scopeLabel}</strong>
              </button>
              <span className="hide-sm muted">{tr.disclaimer}</span>
            </div>
          </form>
        </main>

        <aside className={sheet ? "pane-viewer open" : "pane-viewer"} aria-label="Viewer">
          <Viewer
            target={viewer}
            customDocs={customDocs}
            lang={lang}
            tr={tr}
            onClose={() => {
              setSheet(false);
              if (!isNarrow()) setViewer(null);
            }}
          />
        </aside>
        {sheet ? <button type="button" className="scrim sheet-scrim only-narrow" aria-label={tr.viewerClose} onClick={() => setSheet(false)} /> : null}
      </div>

      {toast ? (
        <div className="toast" role="status">
          {toast}
        </div>
      ) : null}
    </div>
  );
}
