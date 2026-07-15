import Link from "next/link";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-zinc-50">
      <h1 className="text-2xl font-semibold text-zinc-900">Blog CMS</h1>
      <div className="flex gap-4">
        <Link
          href="/admin/posts"
          className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800"
        >
          Go to Admin
        </Link>
        <Link
          href="/preview"
          className="rounded-md border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-900 hover:bg-zinc-100"
        >
          View Blog Preview
        </Link>
      </div>
    </div>
  );
}
