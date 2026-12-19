"use client";

import { useEffect, useRef, useState } from "react";
import type { Dict } from "@/lib/i18n";
import type { SearchResult } from "@/lib/search";
import type { AskReply, Passage } from "@/lib/types";
import { Alert, Bolt, Check, Copy, Search, Shield, Spark, ThumbDown, ThumbUp } from "./icons";
import { Answer, Highlight } from "./Rich";

export type Assistant = {
  id: string;
  role: "assistant";
  question: string;
  status: "search" | "write" | "done";
  search?: SearchResult;
  /** The passages sent as sources, numbered 1..n, in the answer's language. */
  passages: Passage[];
  reply?: AskReply;
  offline?: "net" | "rate";
  ms?: number;
};
export type UserTurn = { id: string; role: "user"; text: string };
export type Turn = Assistant | UserTurn;

type Props = { turn: Assistant; tr: Dict; onCite: (passage: Passage, terms: string[]) => void };

function docCount(passages: Passage[]): number {
  return new Set(passages.map((passage) => passage.docId)).size;
}

export default function AssistantTurn({ turn, tr, onCite }: Props) {
  const [showHow, setShowHow] = useState(false);
  const [copied, setCopied] = useState(false);
  const [vote, setVote] = useState<"up" | "down" | null>(null);
  const howRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (showHow) howRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [showHow]);
  const terms = turn.search?.terms ?? [];

  if (turn.status !== "done" || !turn.reply) {
    const found = turn.search;
    return (
      <div className="turn assistant pending" aria-live="polite">
        <ol className="steps">
          <li className="done">
            <Check width={14} height={14} /> {tr.stepRead}
          </li>
          <li className={found ? "done" : "active"}>
            {found ? <Check width={14} height={14} /> : <Search width={14} height={14} />}
            {found ? (found.hits.length ? tr.stepFound(found.hits.length, docCount(found.hits)) : tr.stepNone) : tr.stepSearch(0)}
          </li>
          {found ? (
            <li className="active">
              <Spark width={14} height={14} /> {tr.stepWrite}
            </li>
          ) : null}
        </ol>
        <div className="shimmer" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
      </div>
    );
  }

  const reply = turn.reply;
  const cite = (n: number) => {
    const passage = turn.passages[n - 1];
    if (passage) onCite(passage, terms);
  };
  const cited = reply.cited.map((n) => ({ n, passage: turn.passages[n - 1] })).filter((item): item is { n: number; passage: Passage } => Boolean(item.passage));
  const closest = reply.notFound ? turn.passages.slice(0, 3) : [];

  const copy = async () => {
    const plain = reply.answer.replace(/\*\*/g, "");
    const list = cited.map(({ n, passage }) => `[${n}] ${passage.docLabel} ${passage.where}`).join("\n");
    try {
      await navigator.clipboard.writeText(list ? `${plain}\n\n${list}` : plain);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard refused */
    }
  };

  return (
    <div className={reply.notFound ? "turn assistant not-found" : "turn assistant"}>
      {reply.notFound ? (
        <p className="nf-title">
          <Alert width={16} height={16} /> {tr.notFoundTitle}
        </p>
      ) : null}
      <Answer text={reply.answer} onCite={cite} citeLabel={tr.sources} />

      {cited.length ? (
        <div className="sources">
          <p className="sources-label">{tr.sources}</p>
          <ul>
            {cited.map(({ n, passage }) => (
              <li key={n}>
                <button type="button" className="source" onClick={() => onCite(passage, terms)}>
                  <span className="source-n">{n}</span>
                  <span className="source-body">
                    <span className="source-head">
                      <strong>{passage.docLabel}</strong> {passage.custom ? passage.where : passage.where}
                    </span>
                    <span className="source-snippet">
                      <Highlight text={passage.text} terms={terms} />
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {closest.length ? (
        <div className="sources faint">
          <p className="sources-label">{tr.closest}</p>
          <ul>
            {closest.map((passage) => (
              <li key={passage.ref}>
                <button type="button" className="source" onClick={() => onCite(passage, terms)}>
                  <span className="source-n">
                    <Search width={12} height={12} />
                  </span>
                  <span className="source-body">
                    <span className="source-head">
                      <strong>{passage.docLabel}</strong> {passage.where}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {turn.offline ? <p className="offline-note">{turn.offline === "rate" ? tr.errorRate : tr.errorNet}</p> : null}

      <div className="turn-foot">
        <span className={reply.mode === "ai" ? "mode ai" : "mode quick"}>
          {reply.mode === "ai" ? <Spark width={13} height={13} /> : <Bolt width={13} height={13} />}
          {reply.mode === "ai" ? `${tr.modeAi} · ${(reply.model || "").replace(/^.*\//, "")}` : turn.offline ? tr.modeOffline : tr.modeQuick}
        </span>
        {!reply.notFound ? (
          <span className="mode grounded">
            <Shield width={13} height={13} /> {tr.grounded(cited.length)}
          </span>
        ) : null}
        <span className="spacer" />
        <button type="button" className="ghost small" onClick={() => setShowHow((open) => !open)} aria-expanded={showHow}>
          {tr.how}
        </button>
        <button type="button" className="icon-button subtle" onClick={copy} aria-label={copied ? tr.copied : tr.copy} title={copied ? tr.copied : tr.copy}>
          {copied ? <Check width={16} height={16} /> : <Copy width={16} height={16} />}
        </button>
        <button type="button" className={vote === "up" ? "icon-button subtle voted" : "icon-button subtle"} onClick={() => setVote("up")} aria-pressed={vote === "up"} aria-label={tr.helpful} title={tr.helpful}>
          <ThumbUp width={16} height={16} />
        </button>
        <button type="button" className={vote === "down" ? "icon-button subtle voted" : "icon-button subtle"} onClick={() => setVote("down")} aria-pressed={vote === "down"} aria-label={tr.notHelpful} title={tr.notHelpful}>
          <ThumbDown width={16} height={16} />
        </button>
      </div>
      {vote ? (
        <p className="thanks" role="status">
          {tr.thanks}
        </p>
      ) : null}

      {showHow && turn.search ? (
        <div className="how" ref={howRef}>
          <div>
            <p className="how-label">1 · {tr.howTerms}</p>
            <p className="chips">
              {turn.search.words.map((word) => (
                <code key={word}>{word}</code>
              ))}
            </p>
          </div>
          <div>
            <p className="how-label">2 · {tr.howRanked(turn.search.considered)}</p>
            <ul className="bars">
              {turn.search.hits.map((hit) => {
                const max = turn.search!.hits[0]!.score || 1;
                return (
                  <li key={hit.ref}>
                    <span className="bar-label">
                      {hit.docLabel} {hit.custom ? hit.where : hit.where.split(" ")[0]}
                    </span>
                    <span className="bar">
                      <span style={{ width: `${Math.max(6, (hit.score / max) * 100)}%` }} />
                    </span>
                    <span className="bar-value">{hit.score.toFixed(1)}</span>
                  </li>
                );
              })}
            </ul>
            <p className="muted tiny">
              {tr.howCoverage}: <strong>{Math.round(turn.search.coverage * 100)}%</strong>
            </p>
          </div>
          <div>
            <p className="how-label">3 · {tr.howModel}</p>
            <p className="small">{reply.mode === "ai" ? `${reply.model} (Groq)` : tr.howModelQuick}</p>
          </div>
          {!reply.notFound ? (
            <div>
              <p className="how-label">4 · {tr.howCheck(cited.length)}</p>
              <p className="muted tiny">
                {tr.howTime}: {turn.ms ? `${(turn.ms / 1000).toFixed(1)} s` : "–"}
              </p>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
