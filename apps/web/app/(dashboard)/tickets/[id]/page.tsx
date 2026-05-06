'use client';

import { useQuery } from '@tanstack/react-query';
import { ticketsApi } from '@/lib/api';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { 
  ArrowLeft, 
  Bot, 
  User, 
  Clock, 
  Tag, 
  Brain, 
  Search, 
  CheckCircle2, 
  AlertCircle,
  Shield,
  MessageSquare,
  Sparkles,
  ChevronDown,
  History,
  Zap,
  Activity
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@workspace/ui/components/card';
import { Badge } from '@workspace/ui/components/badge';
import { Button } from '@workspace/ui/components/button';
import { Separator } from '@workspace/ui/components/separator';

const statusColors: any = {
  OPEN: 'bg-blue-100 text-blue-700 border-blue-200',
  PENDING: 'bg-amber-100 text-amber-700 border-amber-200',
  RESOLVED: 'bg-green-100 text-green-700 border-green-200',
};
const priorityColors: any = {
  HIGH: 'bg-red-100 text-red-700 border-red-200',
  LOW: 'bg-slate-100 text-slate-700 border-slate-200',
};

const traceIcons: any = {
  'Tool Call: get_customer_info': User,
  'Tool Call: search_kb': Search,
  'Tool Call: set_priority': Tag,
  'Tool Call: propose_resolution': Sparkles,
  'Tool Call: escalate_to_human': AlertCircle,
  'Tool Call: triage_ticket': Shield,
  'Final Response': CheckCircle2,
  'Final Decision': Brain,
};

function TraceItem({ trace }: { trace: any }) {
  const Icon = traceIcons[trace.action] || Brain;
  let obs: any = trace.observation;
  try { obs = JSON.parse(trace.observation); } catch {}

  return (
    <div className="relative pl-8 pb-8 group">
      {/* Connector Line */}
      <div className="absolute left-[11px] top-6 bottom-0 w-px bg-slate-200 group-last:hidden" />
      
      {/* Icon Node */}
      <div className="absolute left-0 top-1 w-6 h-6 rounded-full bg-white border border-slate-200 flex items-center justify-center z-10 shadow-sm group-hover:border-indigo-300 transition-colors">
        <Icon className="w-3 h-3 text-indigo-600" />
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm hover:shadow-md transition-all duration-300">
        <div className="flex justify-between items-center mb-3">
          <span className="font-bold text-[13px] text-slate-900">{trace.action}</span>
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
            {new Date(trace.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
          </span>
        </div>
        
        {trace.thought && trace.thought !== `Executing ${trace.action?.split(': ')[1]} based on protocol.` && (
          <div className="text-[12px] text-slate-500 leading-relaxed mb-4 italic px-4 py-2 bg-indigo-50/50 rounded-lg border-l-2 border-indigo-200">
            {trace.thought}
          </div>
        )}

        <div className="bg-slate-50 border border-slate-100 rounded-lg p-4 overflow-x-auto">
          <pre className="text-[11px] text-slate-600 font-mono leading-relaxed whitespace-pre-wrap break-all">
            {typeof obs === 'object' ? JSON.stringify(obs, null, 2) : obs}
          </pre>
        </div>
      </div>
    </div>
  );
}

export default function TicketDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const { data: ticket, isLoading, error } = useQuery({
    queryKey: ['ticket', id],
    queryFn: () => ticketsApi.get(id).then(r => r.data.data),
    refetchInterval: 5000,
  });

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

  if (isLoading) return (
    <div className="p-20 flex flex-col items-center justify-center min-h-[400px] text-slate-400 gap-4">
      <div className="w-10 h-10 border-2 border-slate-200 border-t-indigo-600 rounded-full animate-spin" />
      <p className="text-sm font-medium">Reconstructing agent reasoning...</p>
    </div>
  );

  if (error || !ticket) return (
    <div className="p-20 text-center">
      <div className="w-16 h-16 bg-red-50 border border-red-100 rounded-3xl flex items-center justify-center mx-auto mb-6">
        <AlertCircle className="w-8 h-8 text-red-500" />
      </div>
      <h2 className="text-xl font-bold text-slate-900 mb-2">Ticket Not Found</h2>
      <p className="text-slate-500 mb-8 max-w-sm mx-auto">The requested record could not be located in the primary index.</p>
      <Link href="/tickets" className="no-underline">
        <Button className="bg-indigo-600 hover:bg-indigo-700 text-white">
          Return to Queue
        </Button>
      </Link>
    </div>
  );

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="p-8 max-w-[1200px] mx-auto"
    >
      {/* Navigation Header */}
      <motion.div variants={itemVariants} className="mb-8">
        <Link href="/tickets" className="inline-flex items-center gap-2 text-slate-400 hover:text-indigo-600 text-[13px] font-bold uppercase tracking-wider transition-all no-underline group">
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          Back to Active Queue
        </Link>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-8 items-start">
        {/* Left Column: Main Analysis */}
        <div className="space-y-8">
          {/* Main Ticket Content */}
          <motion.div variants={itemVariants}>
            <Card className="shadow-sm overflow-hidden border-slate-200">
              <CardHeader className="bg-slate-50/50 border-b border-slate-100 p-8">
                <div className="flex flex-wrap gap-2 mb-6">
                  <Badge variant="secondary" className={`font-bold tracking-wider uppercase text-[10px] ${statusColors[ticket.status] || 'bg-slate-100 text-slate-700 border-slate-200'}`}>
                    {ticket.status}
                  </Badge>
                  <Badge variant="secondary" className={`font-bold tracking-wider uppercase text-[10px] ${priorityColors[ticket.priority] || 'bg-slate-100 text-slate-700 border-slate-200'}`}>
                    {ticket.priority} Priority
                  </Badge>
                  {ticket.resolvedBy === 'AI' && (
                    <Badge className="bg-indigo-600 text-white font-bold tracking-wider uppercase text-[10px] border-transparent">
                      Autonomous
                    </Badge>
                  )}
                </div>
                <CardTitle className="text-2xl font-bold text-slate-900 leading-tight mb-4">
                  {ticket.subject}
                </CardTitle>
                <div className="flex flex-wrap items-center gap-6 text-[12px] text-slate-500 font-medium">
                  <div className="flex items-center gap-2">
                    <User className="w-3.5 h-3.5 text-indigo-500" />
                    {ticket.customerEmail}
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    {new Date(ticket.createdAt).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-8">
                <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100 text-[15px] text-slate-700 leading-relaxed whitespace-pre-wrap">
                  {ticket.content}
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* AI Response Card */}
          {ticket.publicResponse && (
            <motion.div variants={itemVariants}>
              <Card className="border-indigo-200 bg-indigo-50/30 shadow-md shadow-indigo-500/5 overflow-hidden">
                <div className="bg-indigo-600 px-8 py-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Bot className="w-4 h-4 text-white" />
                    <span className="text-[11px] font-bold text-white uppercase tracking-widest">Public Resolution</span>
                  </div>
                  <Badge className="bg-white/20 text-white text-[10px] font-bold border-transparent uppercase">AI Generated</Badge>
                </div>
                <CardContent className="p-8">
                  <div className="text-[15px] text-slate-800 leading-relaxed font-medium">
                    {ticket.publicResponse}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Reasoning Trace */}
          {ticket.agentTraces?.length > 0 && (
            <motion.div variants={itemVariants} className="space-y-6">
              <div className="flex items-center justify-between px-2">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-indigo-100 rounded-xl">
                    <Activity className="w-5 h-5 text-indigo-700" />
                  </div>
                  <h3 className="font-bold text-slate-900">Decision Reasoning Trace</h3>
                </div>
                <Badge variant="outline" className="text-slate-400 border-slate-200">
                  {ticket.agentTraces.length} Actions
                </Badge>
              </div>
              
              <div className="space-y-0">
                {ticket.agentTraces.map((trace: any) => (
                  <TraceItem key={trace.id} trace={trace} />
                ))}
              </div>
            </motion.div>
          )}
        </div>

        {/* Right Column: Metadata Widgets */}
        <div className="space-y-8 sticky top-8">
          {/* Confidence Widget */}
          <motion.div variants={itemVariants}>
            <Card className="shadow-sm border-slate-200">
              <CardHeader className="p-6 pb-2">
                <CardTitle className="text-[11px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                  <Zap className="w-3 h-3 text-indigo-500" />
                  Inference Confidence
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                {ticket.confidenceScore != null ? (
                  <div className="space-y-6">
                    <div className="flex items-end justify-between">
                      <div className={`text-4xl font-bold tracking-tight ${
                        ticket.confidenceScore > 85 ? 'text-indigo-600' : ticket.confidenceScore > 50 ? 'text-amber-600' : 'text-rose-600'
                      }`}>
                        {ticket.confidenceScore}%
                      </div>
                      <div className="text-[11px] font-bold text-slate-400 pb-1.5 uppercase tracking-tighter">System Trust</div>
                    </div>
                    
                    <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div 
                        className={`h-full transition-all duration-1000 ease-out ${
                          ticket.confidenceScore > 85 ? 'bg-indigo-600' : ticket.confidenceScore > 50 ? 'bg-amber-500' : 'bg-rose-500'
                        }`}
                        style={{ width: `${ticket.confidenceScore}%` }}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4 pt-2">
                      <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 text-center">
                        <div className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter mb-1">Vector Fit</div>
                        <div className="text-[13px] font-bold text-slate-900">{(ticket.kbSimilarityScore * 100).toFixed(1)}%</div>
                      </div>
                      <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 text-center">
                        <div className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter mb-1">Threshold</div>
                        <div className="text-[13px] font-bold text-slate-900">50.0%</div>
                      </div>
                    </div>

                    <p className="text-[11px] text-slate-400 leading-relaxed italic border-t border-slate-100 pt-4">
                      Autonomous resolution protocol triggered only above 50% confidence.
                    </p>
                  </div>
                ) : (
                  <div className="py-8 text-center text-slate-400 text-sm italic">
                    Calculating metrics...
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>

          {/* Attributes List */}
          <motion.div variants={itemVariants}>
            <Card className="shadow-sm border-slate-200">
              <CardHeader className="p-6 pb-2">
                <CardTitle className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Metadata Context</CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="space-y-4">
                  {[
                    { label: 'Tracking ID', value: ticket.id.slice(0, 8), mono: true },
                    { label: 'Agent Status', value: ticket.agentStatus, highlight: true },
                    { label: 'Resolver', value: ticket.resolvedBy || 'Human Queue' },
                    { label: 'Assigned Agent', value: ticket.assignedTo || 'Unassigned' },
                  ].map((item: any) => (
                    <div key={item.label} className="flex justify-between items-center py-2 border-b border-slate-100 last:border-0">
                      <span className="text-[12px] text-slate-500">{item.label}</span>
                      <span className={`text-[12px] font-bold ${item.highlight ? 'text-indigo-600' : 'text-slate-900'} ${item.mono ? 'font-mono' : ''}`}>
                        {item.value}
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}
