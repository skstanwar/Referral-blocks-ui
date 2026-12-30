"use client";

export default function CompactPagination({
  page,
  pages,
  onPageChange,
  align = "center",
}: {
  page: number;
  pages: number;
  onPageChange: (page: number) => void;
  align?: "center" | "right";
}) {
  if (pages <= 1) return null;

  const items: Array<number | "ellipsis-start" | "ellipsis-end"> =
    pages <= 5
      ? Array.from({ length: pages }, (_, index) => index + 1)
      : [
          1,
          ...(page > 3 ? ["ellipsis-start" as const] : []),
          ...Array.from({ length: 3 }, (_, index) => page - 1 + index)
            .filter((value) => value > 1 && value < pages),
          ...(page < pages - 2 ? ["ellipsis-end" as const] : []),
          pages,
        ].filter((item, index, all) => typeof item !== "number" || all.indexOf(item) === index);

  return (
    <nav aria-label="Pagination" className={`mt-8 flex ${align === "right" ? "justify-end" : "justify-center"} items-center gap-1.5`}>
      <button
        type="button"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
        className="h-9 min-w-9 rounded-sm border border-slate-300 bg-white px-2 text-xs font-bold disabled:cursor-not-allowed disabled:opacity-40"
        aria-label="Previous page"
      >
        ‹
      </button>
      {items.map((item) =>
        typeof item === "string" ? (
          <span key={item} className="grid h-9 min-w-9 place-items-center text-xs font-bold text-slate-400">…</span>
        ) : (
          <button
            type="button"
            key={item}
            onClick={() => onPageChange(item)}
            aria-current={item === page ? "page" : undefined}
            className={`h-9 min-w-9 rounded-sm text-xs font-bold ${item === page ? "bg-gradient-to-r from-pink-500 to-violet-600 text-white shadow-sm" : "border border-slate-300 bg-white text-slate-700"}`}
          >
            {item}
          </button>
        )
      )}
      <button
        type="button"
        disabled={page >= pages}
        onClick={() => onPageChange(page + 1)}
        className="h-9 min-w-9 rounded-sm border border-slate-300 bg-white px-2 text-xs font-bold disabled:cursor-not-allowed disabled:opacity-40"
        aria-label="Next page"
      >
        ›
      </button>
    </nav>
  );
}
