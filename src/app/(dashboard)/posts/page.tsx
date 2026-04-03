import { getPostsPaginated } from "@/lib/actions/posts";
import { PostsClient } from "./posts-client";

export const dynamic = "force-dynamic";

export default async function PostsPage() {
  const data = await getPostsPaginated();
  return <PostsClient initialData={data} />;
}
