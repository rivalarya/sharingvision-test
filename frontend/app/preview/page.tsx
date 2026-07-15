"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Pagination } from "@/components/ui/pagination";
import { getPosts } from "@/lib/api";
import type { Post } from "@/types/post";

const PAGE_SIZE = 5;

export default function PreviewPage() {
  const [page, setPage] = useState(1);
  const [posts, setPosts] = useState<Post[]>([]);
  const [hasNext, setHasNext] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (currentPage: number) => {
    setLoading(true);
    setError(null);
    try {
      const offset = (currentPage - 1) * PAGE_SIZE;
      const res = await getPosts(PAGE_SIZE + 1, offset, "publish");
      const data = res.data ?? [];
      setHasNext(data.length > PAGE_SIZE);
      setPosts(data.slice(0, PAGE_SIZE));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load articles");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load(page);
  }, [page, load]);

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6 p-8">
      <h1 className="text-2xl font-semibold text-zinc-900">Blog</h1>

      {loading && <p className="text-sm text-zinc-500">Loading...</p>}
      {error && <p className="text-sm text-red-600">{error}</p>}
      {!loading && !error && posts.length === 0 && (
        <p className="text-sm text-zinc-500">No published articles yet.</p>
      )}

      <div className="flex flex-col gap-4">
        {posts.map((post) => (
          <Link
            key={post.id}
            href={`/preview/${post.id}`}
            className="flex flex-col gap-2 rounded-lg border border-zinc-200 p-5 hover:border-zinc-300"
          >
            <Badge variant="secondary" className="w-fit">
              {post.category}
            </Badge>
            <h2 className="text-lg font-semibold text-zinc-900">{post.title}</h2>
            <p className="line-clamp-2 text-sm text-zinc-500">{post.content}</p>
          </Link>
        ))}
      </div>

      {!loading && !error && posts.length > 0 && (
        <Pagination page={page} hasNext={hasNext} onPageChange={setPage} />
      )}
    </div>
  );
}
