import type { ApiResponse, Post, PostRequest, PostStatus } from "@/types/post";

async function request<T>(path: string, options?: RequestInit): Promise<ApiResponse<T>> {
  const res = await fetch(`/api${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options?.headers || {}),
    },
    cache: "no-store",
  });

  const json = (await res.json()) as ApiResponse<T>;

  if (!res.ok) {
    const message = Array.isArray(json.data) ? json.data.join(", ") : json.message;
    throw new Error(message || "Request failed");
  }

  return json;
}

export function getPosts(limit: number, offset: number, status?: PostStatus) {
  const query = status ? `?status=${status}` : "";
  return request<Post[]>(`/article/${limit}/${offset}${query}`);
}

export function getPost(id: number) {
  return request<Post>(`/article/${id}`);
}

export function createPost(payload: PostRequest) {
  return request<Post>(`/article`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updatePost(id: number, payload: PostRequest) {
  return request<Post>(`/article/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export function deletePost(id: number) {
  return request<null>(`/article/${id}`, {
    method: "DELETE",
  });
}