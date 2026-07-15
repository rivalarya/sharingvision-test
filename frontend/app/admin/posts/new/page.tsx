"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PostForm } from "@/components/posts/post-form";
import { createPost } from "@/lib/api";
import type { PostRequest } from "@/types/post";

export default function NewPostPage() {
  const handleSubmit = async (payload: PostRequest) => {
    await createPost(payload);
  };

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6 p-8">
      <Link href="/admin/posts" className="flex items-center gap-1 text-sm text-zinc-500 hover:text-zinc-900">
        <ArrowLeft className="size-4" /> Back to All Posts
      </Link>
      <h1 className="text-xl font-semibold text-zinc-900">Add New</h1>
      <PostForm onSubmit={handleSubmit} />
    </div>
  );
}
