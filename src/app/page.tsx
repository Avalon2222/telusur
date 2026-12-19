import App from "@/components/App";
import type { Lang } from "@/lib/types";

type Search = Promise<Record<string, string | string[] | undefined>>;

export default async function Page({ searchParams }: { searchParams: Search }) {
  const params = await searchParams;
  const lang: Lang | undefined = params.lang === "en" ? "en" : params.lang === "id" ? "id" : undefined;
  const doc = typeof params.doc === "string" ? params.doc : undefined;
  const clause = typeof params.c === "string" ? params.c : undefined;
  return <App initialLang={lang} openDoc={doc} openClause={clause} />;
}
