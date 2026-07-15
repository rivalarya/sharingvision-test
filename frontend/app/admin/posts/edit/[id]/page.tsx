"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PostForm } from "@/components/posts/post-form";
import { getPost, updatePost } from "@/lib/api";
import type { Post, PostRequest } from "@/types/post";

export default function EditPostPage() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);

  const [post, setPost] = useState<Post | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getPost(id)
      .then((res) => setPost(res.data))
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load article"))
      .finally(() => setLoading(false));
  }, [id]);

  const handleSubmit = async (payload: PostRequest) => {
    await updatePost(id, payload);
  };

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6 p-8">
      <Link href="/admin/posts" className="flex items-center gap-1 text-sm text-zinc-500 hover:text-zinc-900">
        <ArrowLeft className="size-4" /> Back to All Posts
      </Link>
      <h1 className="text-xl font-semibold text-zinc-900">Edit Article</h1>

      {loading && <p className="text-sm text-zinc-500">Loading...</p>}
      {error && <p className="text-sm text-red-600">{error}</p>}
      {post && <PostForm initialData={post} onSubmit={handleSubmit} />}
    </div>
  );
}
