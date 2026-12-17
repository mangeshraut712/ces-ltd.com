import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center market-grid text-white px-6 text-center">
      <p className="text-sm font-semibold uppercase tracking-wide text-teal-200">404</p>
      <h1 className="mt-3 text-3xl font-semibold text-white">Page not found</h1>
      <p className="mt-2 max-w-md text-teal-100">
        That path is not part of the CES Ltd static site.
      </p>
      <Link
        href="/"
        className="mt-6 rounded-md bg-amber-300 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-amber-200"
      >
        Back to home
      </Link>
    </main>
  );
}
