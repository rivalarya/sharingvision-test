"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import type { Post, PostRequest, PostStatus } from "@/types/post";

interface PostFormProps {
  initialData?: Post;
  onSubmit: (payload: PostRequest) => Promise<void>;
}

const TITLE_MIN = 20;
const CONTENT_MIN = 200;
const CATEGORY_MIN = 3;

function PostForm({ initialData, onSubmit }: PostFormProps) {
  const router = useRouter();
  const [title, setTitle] = useState(initialData?.title ?? "");
  const [content, setContent] = useState(initialData?.content ?? "");
  const [category, setCategory] = useState(initialData?.category ?? "");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<PostStatus | null>(null);

  const validate = () => {
    if (title.trim().length < TITLE_MIN) return `Title must be at least ${TITLE_MIN} characters`;
    if (content.trim().length < CONTENT_MIN)
      return `Content must be at least ${CONTENT_MIN} characters`;
    if (category.trim().length < CATEGORY_MIN)
      return `Category must be at least ${CATEGORY_MIN} characters`;
    return null;
  };

  const handleSubmit = async (status: PostStatus) => {
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setError(null);
    setLoading(status);
    try {
      await onSubmit({ title, content, category, status });
      router.push("/admin/posts");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save article");
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <Label htmlFor="title">Title</Label>
        <Input
          id="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Article title (min 20 characters)"
        />
        <span className="text-xs text-zinc-400">{title.trim().length}/{TITLE_MIN} min</span>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="category">Category</Label>
        <Input
          id="category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          placeholder="e.g. Technology"
        />
        <span className="text-xs text-zinc-400">{category.trim().length}/{CATEGORY_MIN} min</span>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="content">Content</Label>
        <Textarea
          id="content"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Article content (min 200 characters)"
        />
        <span className="text-xs text-zinc-400">{content.trim().length}/{CONTENT_MIN} min</span>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="flex gap-3">
        <Button
          variant="outline"
          disabled={loading !== null}
          onClick={() => handleSubmit("draft")}
        >
          {loading === "draft" ? "Saving..." : "Draft"}
        </Button>
        <Button disabled={loading !== null} onClick={() => handleSubmit("publish")}>
          {loading === "publish" ? "Publishing..." : "Publish"}
        </Button>
      </div>
    </div>
  );
}

export { PostForm };
