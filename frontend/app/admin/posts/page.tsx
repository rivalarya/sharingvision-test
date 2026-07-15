"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { Pencil, Trash2 } from "lucide-react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { getPosts, updatePost, deletePost } from "@/lib/api";
import type { Post, PostStatus } from "@/types/post";

const TABS: { value: PostStatus; label: string }[] = [
  { value: "publish", label: "Published" },
  { value: "draft", label: "Drafts" },
  { value: "thrash", label: "Trashed" },
];

const PAGE_SIZE = 50;

export default function AllPostsPage() {
  const [status, setStatus] = useState<PostStatus>("publish");
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (currentStatus: PostStatus) => {
    setLoading(true);
    setError(null);
    try {
      const res = await getPosts(PAGE_SIZE, 0, currentStatus);
      setPosts(res.data ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load articles");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load(status);
  }, [status, load]);

  const handleTrash = async (post: Post) => {
    if (post.status === "thrash") {
      if (!confirm(`Permanently delete "${post.title}"?`)) return;
      try {
        await deletePost(post.id);
        setPosts((prev) => prev.filter((p) => p.id !== post.id));
      } catch (err) {
        alert(err instanceof Error ? err.message : "Failed to delete article");
      }
      return;
    }

    if (!confirm(`Move "${post.title}" to trash?`)) return;

    try {
      await updatePost(post.id, {
        title: post.title,
        content: post.content,
        category: post.category,
        status: "thrash",
      });
      setPosts((prev) => prev.filter((p) => p.id !== post.id));
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to move article to trash");
    }
  };

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6 p-8">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-zinc-900">All Posts</h1>
        <Link href="/admin/posts/new">
          <Button>Add New</Button>
        </Link>
      </div>

      <Tabs value={status} onValueChange={(v) => setStatus(v as PostStatus)}>
        <TabsList>
          {TABS.map((tab) => (
            <TabsTrigger key={tab.value} value={tab.value}>
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>

        {TABS.map((tab) => (
          <TabsContent key={tab.value} value={tab.value}>
            {loading && <p className="text-sm text-zinc-500">Loading...</p>}
            {error && <p className="text-sm text-red-600">{error}</p>}
            {!loading && !error && posts.length === 0 && (
              <p className="text-sm text-zinc-500">No articles here.</p>
            )}
            {!loading && !error && posts.length > 0 && (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Title</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead className="w-24 text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {posts.map((post) => (
                    <TableRow key={post.id}>
                      <TableCell className="font-medium text-zinc-900">{post.title}</TableCell>
                      <TableCell className="text-zinc-500">{post.category}</TableCell>
                      <TableCell>
                        <div className="flex items-center justify-end gap-2">
                          <Link href={`/admin/posts/edit/${post.id}`}>
                            <Button variant="ghost" size="icon" aria-label="Edit">
                              <Pencil className="size-4" />
                            </Button>
                          </Link>
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label="Trash"
                            onClick={() => handleTrash(post)}
                          >
                            <Trash2 className="size-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
