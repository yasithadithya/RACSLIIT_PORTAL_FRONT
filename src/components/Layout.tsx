import type { ReactNode } from 'react';
import Sidebar from './Sidebar';

interface LayoutProps {
  children: ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  return (
    <div className="flex min-h-screen bg-zinc-50 dark:bg-zinc-950 font-sans transition-colors duration-200">
      <Sidebar />
      <main className="flex-1 min-w-0 overflow-x-hidden overflow-y-auto">
        <div className="container mx-auto px-4 md:px-8 py-6 md:py-8 max-w-7xl">
          {children}
        </div>
      </main>
    </div>
  );
}
