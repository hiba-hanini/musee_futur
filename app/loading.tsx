export default function Loading() {
  return (
    <div className="min-h-screen bg-white">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-16 sm:px-6 lg:px-8">
        <div className="h-10 w-64 animate-pulse bg-[#E5E5E5]" />
        <div className="h-64 w-full animate-pulse bg-[#F6F6F6]" />
        <div className="grid gap-6 md:grid-cols-2">
          <div className="h-80 animate-pulse bg-[#F6F6F6]" />
          <div className="h-80 animate-pulse bg-[#F6F6F6]" />
        </div>
      </div>
    </div>
  );
}
