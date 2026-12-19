import type { SVGProps } from "react";

type P = SVGProps<SVGSVGElement>;
const base = { width: 18, height: 18, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;

export function Logo(props: P) {
  return (
    <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true" {...props}>
      <rect x="1" y="1" width="30" height="30" rx="9" fill="var(--teal)" />
      <path d="M10 7.5h8.5l4 4V22a2.5 2.5 0 0 1-2.5 2.5h-10A2.5 2.5 0 0 1 7.5 22V10A2.5 2.5 0 0 1 10 7.5Z" fill="#fff" />
      <path d="M18.5 7.5v4h4" fill="none" stroke="var(--teal)" strokeWidth="1.2" strokeLinejoin="round" />
      <rect x="10.5" y="13" width="9" height="2.6" rx="1.3" fill="var(--marker)" />
      <path d="M10.5 18.2h6.5M10.5 21h4.5" stroke="#9fb3ae" strokeWidth="1.4" strokeLinecap="round" />
      <circle cx="21.6" cy="21.2" r="3.4" fill="#fff" stroke="var(--ink)" strokeWidth="1.6" />
      <path d="m24 23.6 2.6 2.6" stroke="var(--ink)" strokeWidth="1.9" strokeLinecap="round" />
    </svg>
  );
}

export const Send = (p: P) => (
  <svg {...base} {...p}>
    <path d="M5 12h13M13 6l6 6-6 6" />
  </svg>
);
export const Doc = (p: P) => (
  <svg {...base} {...p}>
    <path d="M7 3h7l5 5v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" />
    <path d="M14 3v5h5M9 13h6M9 17h4" />
  </svg>
);
export const Upload = (p: P) => (
  <svg {...base} {...p}>
    <path d="M12 16V4M7 9l5-5 5 5M5 20h14" />
  </svg>
);
export const Close = (p: P) => (
  <svg {...base} {...p}>
    <path d="M6 6l12 12M18 6 6 18" />
  </svg>
);
export const Check = (p: P) => (
  <svg {...base} {...p}>
    <path d="m5 12.5 4.2 4.2L19 7" />
  </svg>
);
export const Copy = (p: P) => (
  <svg {...base} {...p}>
    <rect x="9" y="9" width="11" height="11" rx="2.5" />
    <path d="M15 9V6.5A2.5 2.5 0 0 0 12.5 4h-6A2.5 2.5 0 0 0 4 6.5v6A2.5 2.5 0 0 0 6.5 15H9" />
  </svg>
);
export const ThumbUp = (p: P) => (
  <svg {...base} {...p}>
    <path d="M7 11v9H4.5A1.5 1.5 0 0 1 3 18.5v-6A1.5 1.5 0 0 1 4.5 11H7Zm0 0 4-7a2 2 0 0 1 3 2l-1 4h5.3a2 2 0 0 1 2 2.4l-1.3 6A2 2 0 0 1 17 20H7" />
  </svg>
);
export const ThumbDown = (p: P) => (
  <svg {...base} {...p} style={{ transform: "rotate(180deg)", ...(p.style || {}) }}>
    <path d="M7 11v9H4.5A1.5 1.5 0 0 1 3 18.5v-6A1.5 1.5 0 0 1 4.5 11H7Zm0 0 4-7a2 2 0 0 1 3 2l-1 4h5.3a2 2 0 0 1 2 2.4l-1.3 6A2 2 0 0 1 17 20H7" />
  </svg>
);
export const Spark = (p: P) => (
  <svg {...base} {...p}>
    <path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18" />
  </svg>
);
export const Bolt = (p: P) => (
  <svg {...base} {...p}>
    <path d="M13 3 5 13.5h6L10 21l8-10.5h-6L13 3Z" />
  </svg>
);
export const Search = (p: P) => (
  <svg {...base} {...p}>
    <circle cx="11" cy="11" r="6.5" />
    <path d="m20 20-4.2-4.2" />
  </svg>
);
export const Alert = (p: P) => (
  <svg {...base} {...p}>
    <path d="M12 4 2.8 19.5h18.4L12 4Z" />
    <path d="M12 10v4.5M12 17.2v.3" />
  </svg>
);
export const Link = (p: P) => (
  <svg {...base} {...p}>
    <path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1" />
    <path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1" />
  </svg>
);
export const Plus = (p: P) => (
  <svg {...base} {...p}>
    <path d="M12 5v14M5 12h14" />
  </svg>
);
export const Chevron = (p: P) => (
  <svg {...base} {...p}>
    <path d="m9 6 6 6-6 6" />
  </svg>
);
export const Trash = (p: P) => (
  <svg {...base} {...p}>
    <path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13" />
  </svg>
);
export const Shield = (p: P) => (
  <svg {...base} {...p}>
    <path d="M12 3 4.5 6v5.5c0 4.6 3.2 8.2 7.5 9.5 4.3-1.3 7.5-4.9 7.5-9.5V6L12 3Z" />
    <path d="m9 12 2.2 2.2L15.5 10" />
  </svg>
);
