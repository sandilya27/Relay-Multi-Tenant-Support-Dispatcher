'use client';

import { useQuery } from '@tanstack/react-query';
import { ticketsApi, customersApi, kbApi } from '@/lib/api';
import { useAuthStore } from '@/store/auth';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { 
  Ticket, 
  Users, 
  BookOpen, 
  Zap, 
  Bot, 
  AlertTriangle, 
  ArrowUpRight,
  Clock,
  Search,
  CheckCircle,
  Database,
  ChevronRight
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@workspace/ui/components/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@workspace/ui/components/table';
import { Badge } from '@workspace/ui/components/badge';
import { Button } from '@workspace/ui/components/button';

function StatCard({ label, value, sub, icon: Icon, colorClass }: any) {
  return (
    <Card className="hover:shadow-md transition-all duration-300">
      <CardContent className="p-6">
        <div className="flex justify-between items-start mb-4">
          <div className={`p-2.5 rounded-xl ${colorClass.bg} border ${colorClass.border}`}>
            <Icon className={`w-6 h-6 ${colorClass.text}`} />
          </div>
          <div className={`w-2 h-2 rounded-full animate-pulse ${colorClass.dotBg}`} />
        </div>
        <div className="text-3xl font-bold tracking-tight text-slate-900 mb-1">{value ?? '—'}</div>
        <div className="text-[13px] font-semibold text-slate-500">{label}</div>
        {sub && <div className="text-[11px] text-slate-400 mt-1">{sub}</div>}
      </CardContent>
    </Card>
  );
}

function TicketRow({ ticket }: { ticket: any }) {
  const statusColors: any = {
    OPEN: 'bg-blue-100 text-blue-700 hover:bg-blue-200',
    PENDING: 'bg-amber-100 text-amber-700 hover:bg-amber-200',
    RESOLVED: 'bg-green-100 text-green-700 hover:bg-green-200',
  };
  const priorityColors: any = {
    HIGH: 'bg-red-100 text-red-700 hover:bg-red-200',
    LOW: 'bg-slate-100 text-slate-700 hover:bg-slate-200',
  };

  return (
    <TableRow className="group hover:bg-slate-50">
      <TableCell className="py-4 px-6">
        <Link href={`/tickets/${ticket.id}`} className="text-slate-900 font-medium hover:text-indigo-600 transition-colors block mb-0.5 no-underline">
          {ticket.subject}
        </Link>
        <span className="text-[11px] text-slate-500">{ticket.customerEmail}</span>
      </TableCell>
      <TableCell className="py-4 px-6 text-center">
        <Badge variant="secondary" className={`font-semibold tracking-wider uppercase text-[10px] ${statusColors[ticket.status] || statusColors.OPEN}`}>
          {ticket.status}
        </Badge>
      </TableCell>
      <TableCell className="py-4 px-6 text-center">
        <Badge variant="secondary" className={`font-semibold tracking-wider uppercase text-[10px] ${priorityColors[ticket.priority] || priorityColors.LOW}`}>
          {ticket.priority}
        </Badge>
      </TableCell>
      <TableCell className="py-4 px-6 text-right text-[12px] text-slate-500">
        <div className="flex items-center justify-end gap-1.5">
          <Clock className="w-3 h-3" />
          {ticket.createdAt && !isNaN(new Date(ticket.createdAt).getTime())
            ? new Date(ticket.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
            : 'Recent'}
        </div>
      </TableCell>
    </TableRow>
  );
}

export default function DashboardPage() {
  const { user } = useAuthStore();

  const { data: ticketsData } = useQuery({
    queryKey: ['tickets'],
    queryFn: () => ticketsApi.list({ limit: 5 }).then(r => r.data.data),
  });

  const { data: customersData } = useQuery({
    queryKey: ['customers'],
    queryFn: () => customersApi.list().then(r => r.data.data),
  });

  const { data: kbData } = useQuery({
    queryKey: ['kb'],
    queryFn: () => kbApi.list().then(r => r.data.data),
  });

  const tickets = ticketsData?.tickets || ticketsData || [];
  const totalTickets = ticketsData?.total || tickets.length;
  const openTickets = tickets.filter((t: any) => t.status === 'OPEN').length;
  const resolvedByAI = tickets.filter((t: any) => t.resolvedBy === 'AI').length;
  const highPriority = tickets.filter((t: any) => t.priority === 'HIGH').length;

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 15 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="p-8 max-w-[1200px] mx-auto"
    >
      {/* Welcome Header */}
      <motion.div variants={itemVariants} className="flex justify-between items-end mb-10">
        <div>
          <div className="text-[11px] font-bold text-indigo-600 uppercase tracking-[0.2em] mb-2">{greeting}</div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 mb-2">Dashboard</h1>
          <p className="text-slate-500 text-sm">Monitor your autonomous support pipeline in real-time.</p>
        </div>
        <div className="flex gap-3">
          <div className="bg-white border border-slate-200 shadow-sm rounded-full flex items-center gap-3 px-4 py-2 text-[12px]">
            <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
            <span className="text-slate-600 font-medium">System Online</span>
          </div>
        </div>
      </motion.div>

      {/* Stats Grid */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard 
          icon={Ticket} 
          label="Total Tickets" 
          value={totalTickets} 
          sub="Queue Throughput" 
          colorClass={{ bg: 'bg-indigo-50', border: 'border-indigo-100', text: 'text-indigo-600', dotBg: 'bg-indigo-500' }} 
        />
        <StatCard 
          icon={AlertTriangle} 
          label="Pending Triage" 
          value={openTickets} 
          sub="Requiring Agent Review" 
          colorClass={{ bg: 'bg-blue-50', border: 'border-blue-100', text: 'text-blue-600', dotBg: 'bg-blue-500' }} 
        />
        <StatCard 
          icon={Bot} 
          label="AI Resolved" 
          value={resolvedByAI} 
          sub="Autonomous Resolutions" 
          colorClass={{ bg: 'bg-emerald-50', border: 'border-emerald-100', text: 'text-emerald-600', dotBg: 'bg-emerald-500' }} 
        />
        <StatCard 
          icon={Zap} 
          label="High Priority" 
          value={highPriority} 
          sub="Critical Tier Issues" 
          colorClass={{ bg: 'bg-rose-50', border: 'border-rose-100', text: 'text-rose-600', dotBg: 'bg-rose-500' }} 
        />
      </motion.div>

      {/* Pipeline Visualization */}
      <motion.div variants={itemVariants}>
        <Card className="mb-8 shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-[0.15em]">AI Pipeline Visualization</h3>
              <Badge variant="outline" className="text-[10px] text-indigo-600 font-medium bg-indigo-50 border-indigo-200">Operational</Badge>
            </div>
            <div className="flex items-center gap-1 overflow-x-auto pb-4 no-scrollbar">
              {[
                { label: 'Intake', icon: Zap, color: 'text-indigo-500', bg: 'bg-indigo-50' },
                { label: 'Queue', icon: Database, color: 'text-blue-500', bg: 'bg-blue-50' },
                { label: 'Customer', icon: Users, color: 'text-amber-500', bg: 'bg-amber-50' },
                { label: 'Search', icon: Search, color: 'text-purple-500', bg: 'bg-purple-50' },
                { label: 'Triage', icon: Bot, color: 'text-rose-500', bg: 'bg-rose-50' },
                { label: 'Solve', icon: CheckCircle, color: 'text-emerald-500', bg: 'bg-emerald-50' },
              ].map((step, i) => (
                <div key={i} className="flex items-center shrink-0 group">
                  <div className="flex flex-col items-center gap-3 min-w-[110px]">
                    <div className={`w-12 h-12 rounded-2xl ${step.bg} border border-slate-100 flex items-center justify-center transition-all duration-300 group-hover:scale-110 group-hover:shadow-md`}>
                      <step.icon className={`w-5 h-5 ${step.color}`} />
                    </div>
                    <div className="text-center">
                      <div className="text-[12px] font-bold text-slate-700">{step.label}</div>
                      <div className="text-[10px] text-slate-400 mt-0.5">Step 0{i+1}</div>
                    </div>
                  </div>
                  {i < 5 && (
                    <div className="w-8 h-[2px] bg-slate-100 mx-2 group-hover:bg-indigo-200 transition-colors" />
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </motion.div>

      <motion.div variants={itemVariants} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Tickets Table */}
        <div className="lg:col-span-2">
          <Card className="h-full shadow-sm">
            <CardHeader className="p-6 flex flex-row justify-between items-center border-b border-slate-100">
              <CardTitle className="text-sm font-bold text-slate-800">Active Queue</CardTitle>
              <Link href="/tickets" className="text-[12px] text-indigo-600 hover:text-indigo-700 flex items-center gap-1 font-medium no-underline">
                View All <ArrowUpRight className="w-3 h-3" />
              </Link>
            </CardHeader>
            <CardContent className="p-0">
              {tickets.length === 0 ? (
                <div className="p-12 text-center text-slate-400">
                  <Ticket className="w-10 h-10 mx-auto mb-4 opacity-30" />
                  <p className="text-sm font-medium italic">No active tickets found.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-slate-50/50 hover:bg-slate-50/50">
                        <TableHead className="py-3 px-6 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Issue</TableHead>
                        <TableHead className="py-3 px-6 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-center">Status</TableHead>
                        <TableHead className="py-3 px-6 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-center">Priority</TableHead>
                        <TableHead className="py-3 px-6 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-right">Activity</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {tickets.slice(0, 5).map((t: any) => <TicketRow key={t.id} ticket={t} />)}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar Widgets */}
        <div className="space-y-6">
          {/* Quick Links Widget */}
          <Card className="shadow-sm">
            <CardHeader className="p-6 pb-4">
              <CardTitle className="text-sm font-bold text-slate-800">System Directory</CardTitle>
            </CardHeader>
            <CardContent className="p-6 pt-0">
              <div className="space-y-3">
                <Link href="/dashboard/customers" className="flex items-center justify-between p-3 rounded-lg bg-slate-50 border border-slate-100 hover:border-indigo-200 transition-all no-underline group">
                  <div className="flex items-center gap-3">
                    <Users className="w-4 h-4 text-indigo-500" />
                    <span className="text-[13px] text-slate-600 font-medium">Customers</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[12px] font-bold text-slate-400">{customersData?.length || 0}</span>
                    <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-indigo-600 group-hover:translate-x-0.5 transition-all" />
                  </div>
                </Link>
                <Link href="/dashboard/kb" className="flex items-center justify-between p-3 rounded-lg bg-slate-50 border border-slate-100 hover:border-indigo-200 transition-all no-underline group">
                  <div className="flex items-center gap-3">
                    <BookOpen className="w-4 h-4 text-indigo-500" />
                    <span className="text-[13px] text-slate-600 font-medium">Knowledge Base</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[12px] font-bold text-slate-400">{kbData?.length || 0}</span>
                    <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-indigo-600 group-hover:translate-x-0.5 transition-all" />
                  </div>
                </Link>
              </div>
            </CardContent>
          </Card>

          {/* Infrastructure Health */}
          <Card className="shadow-sm">
            <CardHeader className="p-6 pb-4">
              <CardTitle className="text-sm font-bold text-slate-800">Infrastructure</CardTitle>
            </CardHeader>
            <CardContent className="p-6 pt-0">
              <div className="space-y-4">
                {[
                  { label: 'Vector DB', status: 'Optimal', icon: Database },
                  { label: 'LLM Worker', status: 'Running', icon: Bot },
                  { label: 'Job Queue', status: 'Connected', icon: Zap },
                ].map((s) => (
                  <div key={s.label} className="flex items-center justify-between group">
                    <div className="flex items-center gap-3">
                      <s.icon className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 transition-colors" />
                      <span className="text-[13px] text-slate-600">{s.label}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_5px_rgba(16,185,129,0.5)]" />
                      <span className="text-[11px] font-bold text-emerald-600 uppercase tracking-tighter">{s.status}</span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </motion.div>
    </motion.div>
  );
}
