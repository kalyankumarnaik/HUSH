export default function Loading() {
  return (
    <div className="flex h-screen w-screen flex-col items-center justify-center bg-[#F0F5FF] text-slate-600">
      <img
        src="/hush-icon.png"
        alt="Hush"
        className="mb-3 h-14 w-14 animate-pulse rounded-2xl object-cover shadow-md"
      />
      <p className="text-sm font-medium text-slate-600">Opening Hush…</p>
    </div>
  );
}
