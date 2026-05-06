'use client';

import { useState } from 'react';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { authApi } from '@/lib/api';
import { useAuthStore } from '@/store/auth';
import { Zap, AlertCircle, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@workspace/ui/components/card';
import { Input } from '@workspace/ui/components/input';
import { Label } from '@workspace/ui/components/label';
import { Button } from '@workspace/ui/components/button';

export default function LoginPage() {
  const router = useRouter();
  const { setAuth, token, _hasHydrated } = useAuthStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (_hasHydrated && token) {
      router.replace('/dashboard');
    }
  }, [_hasHydrated, token, router]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await authApi.login(email, password);
      const { token, user } = res.data.data;
      setAuth(user, token);
      router.replace('/dashboard');
    } catch (err: any) {
      setError(err?.response?.data?.error?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-[-20%] left-1/2 -translate-x-1/2 w-[80%] h-[60%] bg-indigo-500/10 blur-[120px] rounded-full pointer-events-none" />
      
      {/* Grid Pattern */}
      <div className="absolute inset-0 opacity-[0.05] pointer-events-none" 
           style={{ backgroundImage: 'linear-gradient(#000 1px, transparent 1px), linear-gradient(90deg, #000 1px, transparent 1px)', backgroundSize: '40px 40px' }} />

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="relative z-10 w-full max-w-[420px] px-6 py-12"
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
            AI-powered support platform
          </p>
        </div>

        <Card className="shadow-xl border-slate-200">
          <CardHeader className="space-y-1 pb-6">
            <CardTitle className="text-2xl font-bold tracking-tight text-center">Welcome back</CardTitle>
            <CardDescription className="text-center">Sign in to your workspace</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="email">Email address</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="admin@acme.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="bg-slate-50"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="bg-slate-50"
                />
              </div>

              {error && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="bg-red-50 border border-red-200 rounded-lg p-3.5 flex items-center gap-3 text-sm text-red-600"
                >
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  {error}
                </motion.div>
              )}

              <Button 
                className="w-full mt-2 bg-indigo-600 hover:bg-indigo-700 text-white" 
                type="submit" 
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  'Sign in →'
                )}
              </Button>
            </form>
          </CardContent>
          <CardFooter>
            {/* Credentials Hint */}
            <div className="w-full p-4 bg-slate-50 border border-slate-100 rounded-lg">
              <div className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-3">Demo Credentials</div>
              <div className="space-y-2 text-[12px] text-slate-600">
                <div className="flex justify-between items-center">
                  <span className="font-medium">Acme Admin</span>
                  <code className="text-indigo-700 bg-indigo-50 px-1.5 py-0.5 rounded border border-indigo-100">admin@acme.com</code>
                </div>
                <div className="flex justify-between items-center">
                  <span className="font-medium">Globex Admin</span>
                  <code className="text-indigo-700 bg-indigo-50 px-1.5 py-0.5 rounded border border-indigo-100">admin@globex.com</code>
                </div>
                <div className="flex justify-between items-center text-amber-700">
                  <span className="font-medium">Superadmin</span>
                  <code className="bg-amber-50 px-1.5 py-0.5 rounded border border-amber-100">admin@relay.dev</code>
                </div>
                <div className="pt-2 text-[11px] text-slate-400 italic border-t border-slate-200 mt-2">
                  * Passwords: <code className="text-slate-500 font-semibold">acme123</code>, <code className="text-slate-500 font-semibold">globex123</code>, <code className="text-slate-500 font-semibold">superadmin123</code>
                </div>
              </div>
            </div>
          </CardFooter>
        </Card>
      </motion.div>
    </div>
  );
}
