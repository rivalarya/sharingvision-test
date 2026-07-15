"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { getPost } from "@/lib/api";
import type { Post } from "@/types/post";

export default function PreviewDetailPage() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);

  const [post, setPost] = useState<Post | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getPost(id)
      .then((res) => {
        if (res.data.status !== "publish") {
          setError("This article is not published");
          return;
        }
        setPost(res.data);
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load article"))
      .finally(() => setLoading(false));
  }, [id]);

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6 p-8">
      <Link href="/preview" className="flex items-center gap-1 text-sm text-zinc-500 hover:text-zinc-900">
        <ArrowLeft className="size-4" /> Back to Blog
      </Link>

      {loading && <p className="text-sm text-zinc-500">Loading...</p>}
      {error && <p className="text-sm text-red-600">{error}</p>}

      {post && (
        <article className="flex flex-col gap-4">
          <Badge variant="secondary" className="w-fit">
            {post.category}
          </Badge>
          <h1 className="text-2xl font-semibold text-zinc-900">{post.title}</h1>
          <p className="whitespace-pre-wrap text-zinc-700">{post.content}</p>
        </article>
      )}
    </div>
  );
}
