'use client';

import { useQuery } from '@tanstack/react-query';
import { tenantsApi } from '@/lib/api';
import { useAuthStore } from '@/store/auth';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { 
  Building2, 
  ShieldCheck, 
  Plus, 
  Search, 
  ArrowUpRight, 
  Globe, 
  Lock, 
  Shield, 
  Database,
  Calendar
} from 'lucide-react';

export default function TenantsPage() {
  const { isSuperAdmin } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    if (!isSuperAdmin()) router.replace('/dashboard');
  }, [isSuperAdmin, router]);

  const { data, isLoading } = useQuery({
    queryKey: ['tenants'],
    queryFn: () => tenantsApi.list().then(r => r.data.data),
    enabled: isSuperAdmin(),
  });

  const tenants = Array.isArray(data) ? data : [];

  if (!isSuperAdmin()) return null;

  return (
    <div className="p-8 max-w-[1200px] mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-400/5 border border-amber-400/20 rounded-full mb-4">
            <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
            <span className="text-[10px] font-bold text-amber-400 uppercase tracking-[0.15em]">System Superadmin</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-white mb-2">Tenants</h1>
          <p className="text-white/40 text-sm">Orchestrate organization-level workspaces and isolation protocols.</p>
        </div>
        
        <div className="flex gap-3">
          <button className="btn-primary py-2.5">
            <Plus className="w-4 h-4" />
            Provision Tenant
          </button>
        </div>
      </div>

      {/* Tenants Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
        {isLoading ? (
          <div className="p-12 text-center text-white/20 col-span-full">
            <div className="w-8 h-8 border-2 border-accent/20 border-t-accent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-sm">Retrieving registry...</p>
          </div>
        ) : tenants.map((tenant: any) => (
          <div key={tenant.id} className="glass p-8 group hover:border-accent/30 transition-all duration-300">
            <div className="flex justify-between items-start mb-8">
              <div className="w-14 h-14 rounded-2xl bg-accent/10 border border-accent/20 flex items-center justify-center font-bold text-2xl text-accent shadow-sm group-hover:bg-accent/20 transition-all">
                {tenant.name.charAt(0)}
              </div>
              <div className="text-right">
                <div className="text-[10px] font-bold text-white/20 uppercase tracking-widest mb-1">Slug Identifier</div>
                <code className="text-[12px] text-white/50 bg-white/5 px-2 py-0.5 rounded border border-white/10 group-hover:border-accent/30 transition-all">
                  /{tenant.slug}
                </code>
              </div>
            </div>

            <h3 className="text-lg font-bold text-white mb-2 group-hover:text-accent transition-colors">{tenant.name}</h3>
            <p className="text-[13px] text-white/40 leading-relaxed line-clamp-2 mb-8 min-h-[40px]">
              {tenant.description || 'Enterprise support workspace with autonomous agent access.'}
            </p>

            <div className="space-y-4 pt-6 border-t border-white/[0.05]">
              <div className="flex flex-col gap-2">
                <span className="text-[10px] font-bold text-white/20 uppercase tracking-widest">Public Endpoint</span>
                <div className="flex items-center gap-2 group/api">
                  <Globe className="w-3.5 h-3.5 text-accent/50 shrink-0" />
                  <code className="text-[11px] text-accent/80 truncate font-mono">/api/tickets/intake/{tenant.slug}</code>
                  <ArrowUpRight className="w-3 h-3 text-white/10 group-hover/api:text-accent transition-colors ml-auto" />
                </div>
              </div>
              <div className="flex items-center justify-between text-[11px]">
                <div className="flex items-center gap-1.5 text-white/30">
                  <Calendar className="w-3.5 h-3.5" />
                  Registered {new Date(tenant.createdAt).toLocaleDateString()}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Security Architecture Widget */}
      <div className="glass p-10 bg-gradient-to-br from-surface to-surface-2">
        <div className="flex flex-col md:flex-row gap-10 items-center">
          <div className="md:max-w-[400px]">
            <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <ShieldCheck className="w-6 h-6 text-accent" />
              Isolation Architecture
            </h3>
            <p className="text-sm text-white/40 leading-relaxed mb-6">
              Relay employs a strict 3-tier tenant isolation protocol to ensure zero cross-contamination of customer data or LLM memory contexts.
            </p>
            <div className="flex gap-4">
              <div className="px-4 py-2 rounded-lg bg-accent/10 border border-accent/20 text-[11px] font-bold text-accent uppercase tracking-widest">Enterprise Ready</div>
              <div className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-[11px] font-bold text-white/40 uppercase tracking-widest">Audit Logs Active</div>
            </div>
          </div>
          
          <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { title: 'Route Level', icon: Lock, desc: 'JWT & Slug validation prevents ID spoofing.' },
              { title: 'Agent Layer', icon: Shield, desc: 'tenantId is hard-injected into LLM tool context.' },
              { title: 'DB Schema', icon: Database, desc: 'Row-level filtering enforced on every transaction.' },
            ].map((layer) => (
              <div key={layer.title} className="bg-white/[0.02] border border-white/[0.05] rounded-2xl p-5 hover:bg-white/[0.04] transition-all group">
                <layer.icon className="w-5 h-5 text-accent/50 mb-4 group-hover:text-accent group-hover:scale-110 transition-all" />
                <h4 className="text-[13px] font-bold text-white/80 mb-2">{layer.title}</h4>
                <p className="text-[11px] text-white/30 leading-relaxed">{layer.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
