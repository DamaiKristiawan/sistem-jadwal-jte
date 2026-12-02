"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-slate-50/70 p-6 text-center">
      <h2 className="text-xl font-bold text-blue-950">
        Terjadi Kesalahan pada Sistem
      </h2>
      <p className="max-w-md text-sm text-slate-600">
        {error.message ||
          "Terjadi kesalahan yang tidak diketahui. Silakan muat ulang halaman atau coba lagi."}
      </p>
      <button
        type="button"
        onClick={reset}
        className="cursor-pointer rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-800"
      >
        Coba Lagi
      </button>
    </div>
  );
}
