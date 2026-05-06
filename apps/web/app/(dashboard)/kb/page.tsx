'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { kbApi } from '@/lib/api';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  BookOpen, 
  Search, 
  Sparkles,  
  History, 
  Plus,
  Database,
  Loader2
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@workspace/ui/components/card';
import { Button } from '@workspace/ui/components/button';
import { Input } from '@workspace/ui/components/input';
import { Badge } from '@workspace/ui/components/badge';
import { Separator } from '@workspace/ui/components/separator';
import { Label } from '@workspace/ui/components/label';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@workspace/ui/components/dialog";

export default function KbPage() {
  const queryClient = useQueryClient();
  const [selected, setSelected] = useState<any>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [search, setSearch] = useState('');

  // Create Form State
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [newTags, setNewTags] = useState('');

  const { data, isLoading, isError } = useQuery({
    queryKey: ['kb'],
    queryFn: () => kbApi.list().then(r => r.data.data),
    staleTime: 1000 * 60 * 5, // 5 minutes
  });

  const createMutation = useMutation({
    mutationFn: (data: any) => kbApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['kb'] });
      setIsCreateOpen(false);
      setNewTitle('');
      setNewContent('');
      setNewTags('');
    }
  });

  const articles = Array.isArray(data) ? data : [];
  const filteredArticles = articles.filter((a: any) => 
    (a.title?.toLowerCase() || '').includes(search.toLowerCase()) || 
    (a.content?.toLowerCase() || '').includes(search.toLowerCase())
  );

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate({
      title: newTitle,
      content: newContent,
      tags: newTags.split(',').map(t => t.trim()).filter(Boolean)
    });
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 15 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <div className="p-8 max-w-[1200px] mx-auto min-h-full">
      <motion.div 
        initial="hidden"
        animate="show"
        variants={{
          hidden: { opacity: 0 },
          show: {
            opacity: 1,
            transition: { staggerChildren: 0.05 }
          }
        }}
      >
        {/* Header */}
        <motion.div variants={itemVariants} className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 mb-2">Knowledge Base</h1>
            <p className="text-slate-500 text-sm">Vectorized training data for the autonomous resolution engine.</p>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <Input 
                type="text" 
                placeholder="Search articles..." 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10 pr-4 py-2.5 text-[13px] bg-white border-slate-200 w-[240px] focus-visible:ring-indigo-500"
              />
            </div>
            <Button 
              className="bg-indigo-600 hover:bg-indigo-700 text-white"
              onClick={() => setIsCreateOpen(true)}
            >
              <Plus className="w-4 h-4 mr-2" />
              New Article
            </Button>
          </div>
        </motion.div>

        {/* Info Banner */}
        <motion.div variants={itemVariants}>
          <Card className="bg-indigo-50/50 border-indigo-100 shadow-sm mb-10 overflow-hidden relative">
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 blur-3xl rounded-full -mr-16 -mt-16" />
            <CardContent className="p-5 flex items-start gap-4 relative z-10">
              <div className="w-10 h-10 rounded-xl bg-white border border-indigo-100 flex items-center justify-center shrink-0 shadow-sm">
                <Sparkles className="w-5 h-5 text-indigo-600" />
              </div>
              <div>
                <h4 className="text-[14px] font-bold text-slate-900 mb-1">Vector Semantic Search Active</h4>
                <p className="text-[13px] text-slate-600 leading-relaxed max-w-[800px]">
                  Articles are automatically embedded using <span className="text-indigo-600 font-mono text-[12px] font-semibold">text-embedding-3-small</span>. 
                  The agent uses cosine similarity to match customer issues with your documentation.
                </p>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Article Grid */}
        <motion.div layout className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {isLoading ? (
            <div className="p-20 text-center text-slate-400 col-span-full">
              <div className="w-10 h-10 border-2 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mx-auto mb-4" />
              <p className="text-sm font-medium">Indexing vector store...</p>
            </div>
          ) : filteredArticles.length === 0 ? (
            <div className="p-20 text-center text-slate-400 col-span-full border-2 border-dashed border-slate-100 rounded-3xl bg-slate-50/50">
              <BookOpen className="w-12 h-12 mx-auto mb-4 opacity-20" />
              <p className="text-sm font-medium italic">No articles found in the repository.</p>
            </div>
          ) : (
            filteredArticles.map((article: any) => (
              <motion.div
                key={article.id}
                layout
                variants={itemVariants}
                onClick={() => setSelected(article)}
                className="cursor-pointer"
              >
                <Card className="group transition-all duration-300 hover:border-indigo-300 hover:shadow-md h-full flex flex-col">
                  <CardContent className="p-6 flex flex-col h-full">
                    <div className="flex justify-between items-start gap-4 mb-4">
                      <h3 className="font-bold text-[15px] text-slate-900 group-hover:text-indigo-600 transition-colors line-clamp-2">
                        {article.title}
                      </h3>
                      <Badge variant="outline" className="shrink-0 text-[10px] bg-indigo-50 text-indigo-700 border-indigo-100 px-2 py-0.5 uppercase tracking-tighter">
                        Vectorized
                      </Badge>
                    </div>

                    <p className="text-[13px] leading-relaxed line-clamp-3 mb-6 text-slate-500 flex-1">
                      {article.content}
                    </p>

                    <Separator className="mb-4 bg-slate-100" />
                    
                    <div className="flex items-center justify-between">
                      <div className="flex gap-1.5 flex-wrap">
                        {article.tags?.slice(0, 2).map((tag: string) => (
                          <span key={tag} className="text-[10px] font-semibold text-slate-400 bg-slate-100 px-2 py-0.5 rounded uppercase tracking-wider">
                            #{tag}
                          </span>
                        ))}
                        {article.tags?.length > 2 && <span className="text-[10px] text-slate-300 font-medium">+{article.tags.length - 2}</span>}
                      </div>
                      <div className="text-[10px] text-slate-400 font-bold uppercase tracking-widest flex items-center gap-1.5 shrink-0">
                        <History className="w-3 h-3" />
                        {article.updatedAt && !isNaN(new Date(article.updatedAt).getTime())
                          ? new Date(article.updatedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
                          : 'Recent'}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))
          )}
        </motion.div>

        {/* New Article Dialog */}
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogContent className="max-w-xl">
            <DialogHeader>
              <DialogTitle>Create Knowledge Base Article</DialogTitle>
              <DialogDescription>
                Add a new article to the vector store. This will be used by the AI to resolve tickets.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="title">Title</Label>
                <Input 
                  id="title" 
                  placeholder="How to reset password" 
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="tags">Tags (comma separated)</Label>
                <Input 
                  id="tags" 
                  placeholder="auth, account, security" 
                  value={newTags}
                  onChange={(e) => setNewTags(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="content">Content</Label>
                <textarea 
                  id="content"
                  rows={8}
                  className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                  placeholder="Provide detailed instructions..."
                  value={newContent}
                  onChange={(e) => setNewContent(e.target.value)}
                  required
                />
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsCreateOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" className="bg-indigo-600 hover:bg-indigo-700 text-white" disabled={createMutation.isPending}>
                  {createMutation.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Embedding Article...
                    </>
                  ) : 'Create Article'}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        {/* Article Detail Dialog */}
        <Dialog open={!!selected} onOpenChange={(open) => !open && setSelected(null)}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            {selected && (
              <>
                <DialogHeader className="pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="p-2 bg-indigo-50 border border-indigo-100 rounded-lg shadow-sm">
                      <Database className="w-4 h-4 text-indigo-600" />
                    </div>
                    <Badge variant="outline" className="text-[10px] bg-indigo-50 text-indigo-700 border-indigo-100 px-2 py-0.5 uppercase tracking-tighter">
                      Vectorized Data
                    </Badge>
                  </div>
                  <DialogTitle className="text-xl font-bold text-slate-900 leading-tight">
                    {selected.title}
                  </DialogTitle>
                  <div className="flex flex-wrap items-center gap-2 mt-3">
                    {selected.tags?.map((tag: string) => (
                      <Badge key={tag} variant="secondary" className="bg-slate-100 text-slate-600 border-slate-200 text-[10px] font-bold uppercase tracking-wider">
                        #{tag}
                      </Badge>
                    ))}
                  </div>
                </DialogHeader>
                
                <div className="py-4">
                  <div className="prose prose-slate max-w-none">
                    <p className="text-[15px] text-slate-600 leading-[1.6] whitespace-pre-wrap">
                      {selected.content}
                    </p>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 flex justify-end">
                  <Button variant="outline" size="sm" onClick={() => setSelected(null)}>
                    Close Article
                  </Button>
                </div>
              </>
            )}
          </DialogContent>
        </Dialog>
      </motion.div>
    </div>
  );
}
