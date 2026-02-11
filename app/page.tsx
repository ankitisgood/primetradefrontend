import Link from 'next/link';

export default function HomePage() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-8 bg-slate-50 dark:bg-slate-900">
      <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-4">Aman</h1>
      <p className="text-slate-600 dark:text-slate-400 mb-8 text-center max-w-md">
        Task dashboard with authentication. Sign in or register to get started.
      </p>
      <div className="flex gap-4">
        <Link
          href="/login"
          className="px-5 py-2.5 rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 font-medium hover:opacity-90 transition"
        >
          Login
        </Link>
        <Link
          href="/register"
          className="px-5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-600 text-slate-900 dark:text-white font-medium hover:bg-slate-100 dark:hover:bg-slate-800 transition"
        >
          Register
        </Link>
      </div>
    </main>
  );
}
