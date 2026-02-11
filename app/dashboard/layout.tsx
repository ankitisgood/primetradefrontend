'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useProfile } from '@/hooks/useProfile';
import { clearAuth } from '@/lib/auth';
import Button from '@/components/ui/Button';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { user, loading: profileLoading } = useProfile();

  const handleLogout = () => {
    clearAuth();
    router.push('/login');
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
      <header className="border-b border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/dashboard" className="text-xl font-bold text-slate-900 dark:text-white">
            Aman
          </Link>
          <div className="flex items-center gap-4">
            {profileLoading ? (
              <span className="text-sm text-slate-500">Loading...</span>
            ) : user ? (
              <span className="text-sm text-slate-600 dark:text-slate-400">{user.name}</span>
            ) : null}
            <Button variant="ghost" onClick={handleLogout}>
              Logout
            </Button>
          </div>
        </div>
      </header>
      <main className="max-w-4xl mx-auto px-4 py-8">{children}</main>
    </div>
  );
}
