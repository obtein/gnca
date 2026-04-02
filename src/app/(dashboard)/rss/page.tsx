import { getRssSources } from "@/lib/actions/rss";
import { RssClient } from "./rss-client";

export const dynamic = "force-dynamic";

export default async function RssPage() {
  const sources = await getRssSources();
  return <RssClient initialSources={sources} />;
}
