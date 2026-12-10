import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-[#F0F5FF] p-4 text-slate-900">
      <div className="w-full max-w-md rounded-3xl border border-blue-100 bg-white p-7 text-center shadow-lg">
        <img
          src="/hush-icon.png"
          alt="Hush"
          className="mx-auto mb-3 h-14 w-14 rounded-2xl object-cover shadow-sm"
        />
        <p className="font-mono text-xs font-semibold uppercase tracking-widest text-blue-600">
          404 • Not Found
        </p>
        <h1 className="mt-1 text-lg font-bold text-slate-900">
          This space doesn&apos;t exist
        </h1>
        <p className="mt-1.5 text-[13px] text-slate-500">
          The room or page you&apos;re looking for may have expired or moved.
        </p>
        <Link
          href="/"
          className="mt-5 inline-flex items-center justify-center rounded-xl bg-blue-600 px-5 py-2 text-[13px] font-semibold text-white hover:bg-blue-700"
        >
          Back to Chats
        </Link>
      </div>
    </div>
  );
}
