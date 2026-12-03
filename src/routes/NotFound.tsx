import { Link } from "react-router-dom";
import { SiteNav } from "@/components/SiteNav";

export function NotFound() {
  return (
    <>
      <SiteNav />
      <main
        id="main"
        className="mx-auto flex min-h-[75dvh] max-w-2xl flex-col justify-center px-6 sm:px-8"
      >
        <h1 className="text-3xl font-semibold tracking-tight">
          Halaman tidak ditemukan
        </h1>
        <p className="mt-4 text-muted">
          Tautannya mungkin salah, atau studi kasusnya belum terbit.
        </p>
        <Link
          to="/"
          className="mt-8 self-start underline decoration-slate underline-offset-4 hover:decoration-accent"
        >
          Kembali ke beranda
        </Link>
      </main>
    </>
  );
}
