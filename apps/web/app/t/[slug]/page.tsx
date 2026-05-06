'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import { ticketsApi } from '@/lib/api';
import { motion } from 'framer-motion';
import { Zap, Send, Loader2, CheckCircle, AlertCircle } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@workspace/ui/components/card';
import { Input } from '@workspace/ui/components/input';
import { Label } from '@workspace/ui/components/label';
import { Button } from '@workspace/ui/components/button';

export default function PublicIntakePage() {
  const params = useParams();
  const slug = params.slug as string;

  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      await ticketsApi.intake(slug, {
        customerEmail: email,
        subject,
        content,
      });
      setSuccess(true);
    } catch (err: any) {
      setError(err?.response?.data?.error?.message || 'Failed to submit ticket. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 relative overflow-hidden">
        {/* Background Decor */}
        <div className="absolute top-[-20%] left-1/2 -translate-x-1/2 w-[80%] h-[60%] bg-indigo-500/10 blur-[120px] rounded-full pointer-events-none" />
        <div className="absolute inset-0 opacity-[0.05] pointer-events-none" 
             style={{ backgroundImage: 'linear-gradient(#000 1px, transparent 1px), linear-gradient(90deg, #000 1px, transparent 1px)', backgroundSize: '40px 40px' }} />

        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="relative z-10 w-full max-w-[420px] px-6 py-12"
        >
          <Card className="shadow-xl border-slate-200 text-center py-8">
            <CardContent className="space-y-4">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 200, damping: 15 }}
                className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4"
              >
                <CheckCircle className="w-8 h-8 text-emerald-600" />
              </motion.div>
              <h2 className="text-2xl font-bold tracking-tight text-slate-900">Ticket Submitted</h2>
              <p className="text-slate-500 text-sm">
                We've received your request and our AI triage system is already analyzing it. We'll be in touch shortly at <span className="font-semibold text-slate-700">{email}</span>.
              </p>
              <Button 
                variant="outline" 
                className="mt-6 w-full"
                onClick={() => {
                  setSuccess(false);
                  setSubject('');
                  setContent('');
                }}
              >
                Submit another request
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-[-20%] left-1/2 -translate-x-1/2 w-[80%] h-[60%] bg-indigo-500/10 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute inset-0 opacity-[0.05] pointer-events-none" 
           style={{ backgroundImage: 'linear-gradient(#000 1px, transparent 1px), linear-gradient(90deg, #000 1px, transparent 1px)', backgroundSize: '40px 40px' }} />

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="relative z-10 w-full max-w-[480px] px-6 py-12"
      >
        {/* Logo */}
        <div className="text-center mb-8">
          <motion.div 
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 200, damping: 15, delay: 0.1 }}
            className="inline-flex items-center gap-2.5 bg-indigo-50 border border-indigo-100 rounded-xl px-5 py-2.5 mb-4 shadow-sm"
          >
            <Zap className="w-6 h-6 text-indigo-600 fill-indigo-600/20" />
            <span className="text-xl font-bold tracking-tight text-slate-900">relay</span>
          </motion.div>
          <p className="text-slate-500 text-sm font-medium">
            Contact Support for <span className="capitalize text-indigo-700 font-semibold">{slug}</span>
          </p>
        </div>

        <Card className="shadow-xl border-slate-200">
          <CardHeader className="space-y-1 pb-6">
            <CardTitle className="text-2xl font-bold tracking-tight text-center">How can we help?</CardTitle>
            <CardDescription className="text-center">Submit a support request and our system will assist you right away.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="email">Email address</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="you@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="bg-slate-50"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="subject">Subject</Label>
                <Input
                  id="subject"
                  type="text"
                  placeholder="Briefly describe your issue"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  required
                  className="bg-slate-50"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="content">Description</Label>
                <textarea
                  id="content"
                  required
                  rows={4}
                  className="flex w-full rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
                  placeholder="Please provide as much detail as possible..."
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                />
              </div>

              {error && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="bg-red-50 border border-red-200 rounded-lg p-3.5 flex flex-col gap-2 text-sm text-red-600"
                >
                  <div className="flex items-center gap-3">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span className="font-semibold">{error}</span>
                  </div>
                  {error.includes('Tenant not found') && (
                    <p className="text-[12px] text-red-500 pl-7">
                      Hint: Try using <code className="bg-red-100 px-1 rounded">acme-corp</code> or <code className="bg-red-100 px-1 rounded">globex-inc</code> for the demo.
                    </p>
                  )}
                </motion.div>
              )}

              <Button 
                className="w-full mt-4 bg-indigo-600 hover:bg-indigo-700 text-white" 
                type="submit" 
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4 mr-2" />
                    Submit Request
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
