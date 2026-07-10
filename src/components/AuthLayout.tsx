import type { ReactNode } from 'react';
import { Sparkles } from 'lucide-react';
import ThemeToggle from './ThemeToggle';

interface AuthLayoutProps {
  children: ReactNode;
}

export default function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-50 dark:bg-zinc-950 transition-colors duration-200">
      {/* Brand panel */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-secondary-600 text-white flex-col justify-center items-center p-12 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-secondary-600/95 to-secondary-800/95" />
        <div className="relative z-10 text-center max-w-lg">
          <div className="mb-8 flex justify-center">
            <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center shadow-lg">
              <Sparkles className="w-11 h-11 text-primary-600" />
            </div>
          </div>
          <h1 className="text-4xl font-bold tracking-tight mb-4">Rotaract SLIIT</h1>
          <p className="text-xl font-semibold text-secondary-100 mb-6">Portal Management</p>
          <p className="text-base text-white/80">
            Empowering student leaders to manage projects, track attendance, and drive impactful
            community service with academic precision.
          </p>
        </div>
      </div>

      {/* Form panel */}
      <div className="w-full lg:w-1/2 flex items-center justify-center relative overflow-y-auto">
        <div className="absolute top-5 right-5 z-10">
          <ThemeToggle className="bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800" />
        </div>
        <div className="w-full max-w-md px-8 py-12">{children}</div>
      </div>
    </div>
  );
}
