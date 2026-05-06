'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuthStore } from '@/store/auth';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  LayoutDashboard, 
  Ticket, 
  Users, 
  BookOpen, 
  Building2, 
  LogOut, 
  Zap,
  ShieldCheck,
  ChevronRight
} from 'lucide-react';
import { Button } from '@workspace/ui/components/button';

const navItems = [
  { href: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { href: '/tickets', label: 'Tickets', icon: Ticket },
  { href: '/customers', label: 'Customers', icon: Users },
  { href: '/kb', label: 'Knowledge Base', icon: BookOpen },
];

const superAdminItems = [
  { href: '/tenants', label: 'Tenants', icon: Building2 },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, token, logout, isSuperAdmin, _hasHydrated } = useAuthStore();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (_hasHydrated && !token) {
      router.replace('/login');
    }
  }, [_hasHydrated, token, router]);

  if (!_hasHydrated || !token) return null;

  function handleLogout() {
    logout();
    router.replace('/login');
  }

  const allNavItems = isSuperAdmin() ? [...navItems, ...superAdminItems] : navItems;

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Sidebar */}
      <aside className="w-[240px] shrink-0 h-screen sticky top-0 bg-white border-r border-slate-200 flex flex-col py-6 px-4 shadow-sm z-20">
        {/* Logo */}
        <div className="px-3 mb-8">
          <Link href="/dashboard" className="flex items-center gap-2.5 no-underline group">
            <div className="w-8 h-8 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center transition-colors group-hover:bg-indigo-100">
              <Zap className="w-4 h-4 text-indigo-600 fill-indigo-600/20" />
            </div>
            <span className="font-bold text-lg tracking-tight text-slate-900">Relay</span>
          </Link>
        </div>

        {/* Tenant Info */}
        <div className="px-3 mb-6">
          {isSuperAdmin() ? (
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
              <div className="flex items-center gap-2 text-amber-700 mb-1">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span className="text-[10px] font-bold uppercase tracking-widest">Superadmin</span>
              </div>
              <div className="text-[12px] text-amber-900/60 font-medium">System Control</div>
            </div>
          ) : (
            <div className="bg-indigo-50 border border-indigo-100 rounded-lg p-3">
              <div className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest mb-1">Workspace</div>
              <div className="text-[13px] font-semibold text-slate-800 capitalize">
                {user?.email.split('@')[1]?.split('.')[0] || 'Tenant'}
              </div>
            </div>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1">
          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.15em] px-3 mb-3">
            Platform
          </div>
          {allNavItems.map((item) => {
            const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));
            const Icon = item.icon;
            return (
              <Link 
                key={item.href} 
                href={item.href} 
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all no-underline ${
                  isActive 
                    ? 'bg-indigo-50 text-indigo-700 font-semibold border border-indigo-100 shadow-sm' 
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-indigo-600' : 'text-slate-400'}`} />
                <span>{item.label}</span>
                {isActive && <ChevronRight className="w-3 h-3 ml-auto text-indigo-400" />}
              </Link>
            );
          })}
        </nav>

        {/* User Profile */}
        <div className="pt-6 border-t border-slate-200 mt-6">
          <div className="px-3 mb-4">
            <div className="text-[13px] font-semibold text-slate-800 truncate mb-0.5">
              {user?.email}
            </div>
            <div className="text-[11px] text-slate-500 font-medium">{user?.role}</div>
          </div>
          <Button
            variant="ghost"
            onClick={handleLogout}
            className="w-full justify-start text-[13px] py-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100"
          >
            <LogOut className="w-4 h-4 mr-2 text-slate-400" />
            Sign out
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto min-h-screen">
        <div className="h-full">
          {children}
        </div>
      </main>
    </div>
  );
}
