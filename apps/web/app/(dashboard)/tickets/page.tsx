'use client';

import { useQuery } from '@tanstack/react-query';
import { ticketsApi } from '@/lib/api';
import Link from 'next/link';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Search, 
  Filter, 
  Bot, 
  User, 
  AlertCircle, 
  Clock,
  History,
  Zap
} from 'lucide-react';
import { Card, CardContent } from '@workspace/ui/components/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@workspace/ui/components/table';
import { Badge } from '@workspace/ui/components/badge';
import { Button } from '@workspace/ui/components/button';
import { Input } from '@workspace/ui/components/input';

const statusColors: any = {
  OPEN: 'bg-blue-100 text-blue-700 hover:bg-blue-200',
  PENDING: 'bg-amber-100 text-amber-700 hover:bg-amber-200',
  RESOLVED: 'bg-green-100 text-green-700 hover:bg-green-200',
};
const priorityColors: any = {
  HIGH: 'bg-red-100 text-red-700 hover:bg-red-200',
  LOW: 'bg-slate-100 text-slate-700 hover:bg-slate-200',
};

export default function TicketsPage() {
  const [filter, setFilter] = useState<string>('ALL');
  const [search, setSearch] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['tickets', filter],
    queryFn: () => ticketsApi.list(filter !== 'ALL' ? { status: filter } : {}).then(r => r.data.data),
  });

  const tickets = Array.isArray(data) ? data : (data?.tickets || []);
  const filteredTickets = tickets.filter((t: any) => 
    t.subject.toLowerCase().includes(search.toLowerCase()) || 
    t.customerEmail.toLowerCase().includes(search.toLowerCase())
  );

  const tabs = ['ALL', 'OPEN', 'PENDING', 'RESOLVED'];

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 10 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="p-8 max-w-[1200px] mx-auto"
    >
      {/* Header */}
      <motion.div variants={itemVariants} className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 mb-2">Tickets</h1>
          <p className="text-slate-500 text-sm">Unified view of all customer requests and AI triage results.</p>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <Input 
              type="text" 
              placeholder="Search tickets..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 pr-4 py-2.5 text-[13px] bg-white border-slate-200 w-[240px] focus-visible:ring-indigo-500"
            />
          </div>
          <Button variant="outline" className="text-slate-600 bg-white">
            <Filter className="w-4 h-4 mr-2 text-slate-400" />
            Filters
          </Button>
        </div>
      </motion.div>

      {/* Tabs */}
      <motion.div variants={itemVariants} className="flex gap-1 p-1 bg-white border border-slate-200 rounded-xl w-fit mb-6 shadow-sm">
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setFilter(tab)}
            className={`px-6 py-2 rounded-lg text-[12px] font-bold tracking-wider uppercase transition-all ${
              filter === tab 
                ? 'bg-indigo-50 text-indigo-700 border border-indigo-100 shadow-sm' 
                : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
            }`}
          >
            {tab}
          </button>
        ))}
      </motion.div>

      {/* Table Container */}
      <motion.div variants={itemVariants}>
        <Card className="overflow-hidden shadow-sm border-slate-200">
          {isLoading ? (
            <div className="p-20 text-center text-slate-400 space-y-4">
              <div className="relative inline-block">
                <div className="w-12 h-12 border-2 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <Zap className="w-4 h-4 text-indigo-500 animate-pulse" />
                </div>
              </div>
              <p className="text-sm font-medium tracking-tight text-slate-500">Syncing with pipeline...</p>
            </div>
          ) : filteredTickets.length === 0 ? (
            <div className="p-20 text-center text-slate-400">
              <div className="w-16 h-16 bg-slate-50 border border-slate-100 rounded-3xl flex items-center justify-center mx-auto mb-6">
                <AlertCircle className="w-8 h-8 text-slate-300" />
              </div>
              <h3 className="text-lg font-bold text-slate-700 mb-2">No tickets found</h3>
              <p className="text-sm max-w-[260px] mx-auto leading-relaxed text-slate-500">
                We couldn't find any tickets matching your current filters.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-slate-50/50 hover:bg-slate-50/50 border-b border-slate-100">
                    <TableHead className="py-4 px-6 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Subject / Customer</TableHead>
                    <TableHead className="py-4 px-6 text-[10px] font-bold text-slate-500 uppercase tracking-widest text-center">Status</TableHead>
                    <TableHead className="py-4 px-6 text-[10px] font-bold text-slate-500 uppercase tracking-widest text-center">Priority</TableHead>
                    <TableHead className="py-4 px-6 text-[10px] font-bold text-slate-500 uppercase tracking-widest text-center">AI Confidence</TableHead>
                    <TableHead className="py-4 px-6 text-[10px] font-bold text-slate-500 uppercase tracking-widest text-center">Resolved By</TableHead>
                    <TableHead className="py-4 px-6 text-[10px] font-bold text-slate-500 uppercase tracking-widest text-right">Created</TableHead>
                    <TableHead className="py-4 px-6 text-[10px] font-bold text-slate-500 uppercase tracking-widest text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredTickets.map((t: any) => {
                    const sc = statusColors[t.status] || statusColors.OPEN;
                    const pc = priorityColors[t.priority] || priorityColors.LOW;
                    
                    return (
                      <TableRow 
                        key={t.id} 
                        className="group hover:bg-slate-50 transition-all duration-200 cursor-pointer border-b border-slate-100 last:border-0" 
                        onClick={() => (window.location.href = `/tickets/${t.id}`)}
                      >
                        <TableCell className="py-4 px-6">
                          <Link 
                            href={`/tickets/${t.id}`} 
                            className="text-slate-900 font-semibold hover:text-indigo-600 transition-colors block mb-1 no-underline truncate max-w-[320px]"
                            title={t.subject}
                          >
                            {t.subject}
                          </Link>
                          <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                            <User className="w-3 h-3" />
                            {t.customerEmail}
                          </div>
                        </TableCell>
                        <TableCell className="py-4 px-6 text-center">
                          <Badge variant="secondary" className={`font-semibold tracking-wider uppercase text-[10px] ${sc}`}>
                            {t.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="py-4 px-6 text-center">
                          <Badge variant="secondary" className={`font-semibold tracking-wider uppercase text-[10px] ${pc}`}>
                            {t.priority}
                          </Badge>
                        </TableCell>
                        <TableCell className="py-4 px-6">
                          {t.confidenceScore != null ? (
                            <div className="flex flex-col items-center gap-1.5">
                              <div className="w-24 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                <div 
                                  className={`h-full rounded-full transition-all duration-500 ${
                                    t.confidenceScore > 85 ? 'bg-emerald-500' : t.confidenceScore > 50 ? 'bg-amber-500' : 'bg-rose-500'
                                  }`}
                                  style={{ width: `${t.confidenceScore}%` }}
                                />
                              </div>
                              <span className="text-[10px] font-bold text-slate-500">{t.confidenceScore}%</span>
                            </div>
                          ) : (
                            <div className="text-center">
                              <History className="w-3.5 h-3.5 text-slate-300 mx-auto" />
                            </div>
                          )}
                        </TableCell>
                        <TableCell className="py-4 px-6 text-center">
                          {t.status === 'RESOLVED' ? (
                            t.resolvedBy === 'AI' ? (
                              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-indigo-50 border border-indigo-100 rounded-md">
                                <Bot className="w-3.5 h-3.5 text-indigo-600" />
                                <span className="text-[10px] font-bold text-indigo-700 uppercase tracking-tighter">Autonomous</span>
                              </div>
                            ) : (
                              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-slate-50 border border-slate-200 rounded-md">
                                <User className="w-3.5 h-3.5 text-slate-500" />
                                <span className="text-[10px] font-bold text-slate-600 uppercase tracking-tighter">Human</span>
                              </div>
                            )
                          ) : (
                            <div className="flex flex-col items-center gap-1 opacity-40 grayscale">
                              <History className="w-3 h-3" />
                              <span className="text-[9px] font-bold uppercase tracking-tighter">
                                {t.status === 'OPEN' ? 'AI Triage' : 'In Human Queue'}
                              </span>
                            </div>
                          )}
                        </TableCell>
                        <TableCell className="py-4 px-6 text-right">
                          <div className="flex items-center justify-end gap-1.5 text-[11px] text-slate-500 font-medium uppercase tracking-tighter">
                            <Clock className="w-3 h-3 text-slate-400" />
                            {t.createdAt && !isNaN(new Date(t.createdAt).getTime())
                              ? new Date(t.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
                              : 'Recent'}
                          </div>
                        </TableCell>
                        <TableCell className="py-4 px-6 text-right">
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="h-8 px-3 text-[11px] font-bold text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50 border border-transparent hover:border-indigo-100 transition-all rounded-lg"
                          >
                            View
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </Card>
      </motion.div>
    </motion.div>
  );
}
