'use client';

import { useQuery } from '@tanstack/react-query';
import { customersApi } from '@/lib/api';
import { motion } from 'framer-motion';
import { 
  Users, 
  Crown, 
  Medal, 
  User as UserIcon, 
  Search, 
  MoreVertical,
  Mail,
  Calendar,
  ChevronRight
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@workspace/ui/components/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@workspace/ui/components/table';
import { Badge } from '@workspace/ui/components/badge';
import { Button } from '@workspace/ui/components/button';
import { Input } from '@workspace/ui/components/input';

const tierColors: any = {
  GOLD: { 
    bg: 'bg-amber-50', 
    text: 'text-amber-700', 
    border: 'border-amber-200',
    icon: Crown,
  },
  SILVER: { 
    bg: 'bg-slate-50', 
    text: 'text-slate-700', 
    border: 'border-slate-200',
    icon: Medal,
  },
  BRONZE: { 
    bg: 'bg-orange-50', 
    text: 'text-orange-700', 
    border: 'border-orange-200',
    icon: UserIcon,
  },
};

export default function CustomersPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['customers'],
    queryFn: () => customersApi.list().then(r => r.data.data),
  });

  const customers = Array.isArray(data) ? data : [];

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
      {/* Header */}
      <motion.div variants={itemVariants} className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 mb-2">Customers</h1>
          <p className="text-slate-500 text-sm">Manage multi-tenant customer directory and service tiers.</p>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <Input 
              type="text" 
              placeholder="Search directory..." 
              className="pl-10 pr-4 py-2.5 text-[13px] bg-white border-slate-200 w-[240px] focus-visible:ring-indigo-500"
            />
          </div>
        </div>
      </motion.div>

      {/* Tier Summary Grid */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        {(['GOLD', 'SILVER', 'BRONZE'] as const).map((tier) => {
          const count = customers.filter((c: any) => c.tier === tier).length;
          const config = tierColors[tier];
          const Icon = config.icon;
          return (
            <Card key={tier} className={`hover:shadow-md transition-all duration-300 border-l-4 ${config.border}`}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className={`p-2.5 rounded-xl ${config.bg} ${config.text} border ${config.border}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-2xl font-bold text-slate-900">{count}</span>
                </div>
                <div className="text-[11px] font-bold text-slate-400 uppercase tracking-[0.2em]">{tier} Segment</div>
              </CardContent>
            </Card>
          );
        })}
      </motion.div>

      {/* Table Container */}
      <motion.div variants={itemVariants}>
        <Card className="overflow-hidden shadow-sm border-slate-200">
          {isLoading ? (
            <div className="p-20 text-center text-slate-400 space-y-4">
              <div className="w-8 h-8 border-2 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mx-auto" />
              <p className="text-sm font-medium">Fetching user directory...</p>
            </div>
          ) : customers.length === 0 ? (
            <div className="p-20 text-center text-slate-400">
              <Users className="w-12 h-12 mx-auto mb-4 opacity-20" />
              <p className="text-sm font-medium italic">No customers registered in this workspace.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-slate-50/50 hover:bg-slate-50/50 border-b border-slate-100">
                    <TableHead className="py-4 px-6 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Customer Name</TableHead>
                    <TableHead className="py-4 px-6 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Email Address</TableHead>
                    <TableHead className="py-4 px-6 text-[10px] font-bold text-slate-500 uppercase tracking-widest text-center">Service Tier</TableHead>
                    <TableHead className="py-4 px-6 text-[10px] font-bold text-slate-500 uppercase tracking-widest text-right">Joined Date</TableHead>
                    <TableHead className="py-4 px-6 text-[10px] font-bold text-slate-500 uppercase tracking-widest text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {customers.map((c: any) => {
                    const config = tierColors[c.tier] || tierColors.BRONZE;
                    return (
                      <TableRow key={c.id} className="group hover:bg-slate-50 transition-all duration-200 border-b border-slate-100 last:border-0">
                        <TableCell className="py-5 px-6">
                          <div className="flex items-center gap-3">
                            <div className={`w-9 h-9 rounded-xl ${config.bg} ${config.text} border ${config.border} flex items-center justify-center font-bold text-[13px] shadow-sm`}>
                              {c.name?.charAt(0) || c.email?.charAt(0)}
                            </div>
                            <span className="font-semibold text-[14px] text-slate-900">{c.name || 'Anonymous User'}</span>
                          </div>
                        </TableCell>
                        <TableCell className="py-5 px-6">
                          <div className="flex items-center gap-2 text-[13px] text-slate-500 group-hover:text-slate-900 transition-colors">
                            <Mail className="w-3.5 h-3.5" />
                            {c.email}
                          </div>
                        </TableCell>
                        <TableCell className="py-5 px-6 text-center">
                          <Badge variant="secondary" className={`font-semibold tracking-wider uppercase text-[10px] ${config.bg} ${config.text} border ${config.border}`}>
                            {c.tier}
                          </Badge>
                        </TableCell>
                        <TableCell className="py-5 px-6 text-right">
                          <div className="flex items-center justify-end gap-1.5 text-[12px] text-slate-500 font-medium">
                            <Calendar className="w-3.5 h-3.5 text-slate-400" />
                            {new Date(c.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                          </div>
                        </TableCell>
                        <TableCell className="py-5 px-6 text-right">
                          <Button variant="ghost" size="icon" className="text-slate-400 hover:text-slate-900 hover:bg-slate-100">
                            <MoreVertical className="w-4 h-4" />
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
