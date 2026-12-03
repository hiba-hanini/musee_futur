export default function Loading() {
  return (
    <div className="mx-auto flex min-h-screen max-w-7xl flex-col gap-8 px-4 py-16 sm:px-6 lg:px-8">
      <div className="h-10 w-64 animate-pulse rounded-xl bg-white/10" />
      <div className="h-64 w-full animate-pulse rounded-3xl bg-white/[0.04]" />
      <div className="grid gap-6 md:grid-cols-2">
        <div className="h-80 animate-pulse rounded-2xl bg-white/[0.04]" />
        <div className="h-80 animate-pulse rounded-2xl bg-white/[0.04]" />
      </div>
    </div>
  );
}
