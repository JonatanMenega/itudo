import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Header } from '@/components/layout/Header';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import {
  Package,
  Briefcase,
  Users,
  Eye,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Search,
  Trash2,
  Pause,
  Play,
  Loader2,
  BarChart3,
  TrendingUp,
  Code2,
  Bot,
  Megaphone,
  Facebook
} from 'lucide-react';
import { AdminDevMonitor } from '@/components/AdminDevMonitor';
import { AdminAIMarketing } from '@/components/AdminAIMarketing';
import { AdminFacebookPosts } from '@/components/AdminFacebookPosts';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import type { Listing } from '@/types/marketplace';
import type { JobListing, JobCandidate } from '@/types/jobs';

interface Profile {
  id: string;
  name: string;
  whatsapp: string;
  city?: string | null;
  region?: string | null;
  user_id?: string | null;
  is_blocked?: boolean | null;
  created_at: string;
}

interface Stats {
  totalListings: number;
  activeListings: number;
  totalJobs: number;
  activeJobs: number;
  totalCandidates: number;
  activeCandidates: number;
  totalUsers: number;
}

export default function Admin() {
  const navigate = useNavigate();
  const { isAdmin, isLoading: authLoading } = useAuth();
  const [stats, setStats] = useState<Stats | null>(null);
  const [listings, setListings] = useState<Listing[]>([]);
  const [jobs, setJobs] = useState<JobListing[]>([]);
  const [candidates, setCandidates] = useState<JobCandidate[]>([]);
  const [users, setUsers] = useState<Profile[]>([]);
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !isAdmin) {
      navigate('/');
      return;
    }

    if (isAdmin) {
      fetchData();
    }
  }, [isAdmin, authLoading, navigate]);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      // Fetch stats
      const [listingsRes, jobsRes, candidatesRes, profilesRes] = await Promise.all([
        supabase.from('listings').select('id, status', { count: 'exact' }),
        supabase.from('job_listings').select('id, status', { count: 'exact' }),
        supabase.from('job_candidates').select('id, is_available', { count: 'exact' }),
        supabase.from('profiles').select('id', { count: 'exact' }),
      ]);

      setStats({
        totalListings: listingsRes.count || 0,
        activeListings: listingsRes.data?.filter(l => l.status === 'active').length || 0,
        totalJobs: jobsRes.count || 0,
        activeJobs: jobsRes.data?.filter(j => j.status === 'active').length || 0,
        totalCandidates: candidatesRes.count || 0,
        activeCandidates: candidatesRes.data?.filter(c => c.is_available).length || 0,
        totalUsers: profilesRes.count || 0,
      });

      // Fetch detailed data
      const [listingsDataRes, jobsDataRes, candidatesDataRes, usersDataRes] = await Promise.all([
        supabase.from('listings').select('*, category:categories(*), profile:profiles(*)').order('created_at', { ascending: false }).limit(50),
        supabase.from('job_listings').select('*').order('created_at', { ascending: false }).limit(50),
        supabase.from('job_candidates').select('*, profile:profiles(*)').order('created_at', { ascending: false }).limit(50),
        supabase.from('profiles').select('*').order('created_at', { ascending: false }),
      ]);

      setListings((listingsDataRes.data || []) as unknown as Listing[]);
      setJobs((jobsDataRes.data || []) as unknown as JobListing[]);
      setCandidates((candidatesDataRes.data || []) as unknown as JobCandidate[]);
      setUsers((usersDataRes.data || []) as unknown as Profile[]);
    } catch (error) {
      console.error('Error fetching admin data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const updateListingStatus = async (id: string, status: string) => {
    try {
      await supabase.from('listings').update({ status }).eq('id', id);
      toast({ title: `Anúncio ${status === 'active' ? 'ativado' : 'pausado'}` });
      fetchData();
    } catch (error: any) {
      toast({ title: 'Erro ao atualizar', description: error.message, variant: 'destructive' });
    }
  };

  const deleteListing = async (id: string) => {
    if (!confirm('Tem certeza que deseja excluir este anúncio?')) return;
    try {
      await supabase.from('listings').delete().eq('id', id);
      toast({ title: 'Anúncio excluído' });
      fetchData();
    } catch (error: any) {
      toast({ title: 'Erro ao excluir', description: error.message, variant: 'destructive' });
    }
  };

  const updateJobStatus = async (id: string, status: string) => {
    try {
      await supabase.from('job_listings').update({ status }).eq('id', id);
      toast({ title: `Vaga ${status === 'active' ? 'ativada' : 'pausada'}` });
      fetchData();
    } catch (error: any) {
      toast({ title: 'Erro ao atualizar', description: error.message, variant: 'destructive' });
    }
  };

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAdmin) {
    return null;
  }

  const filteredListings = listings.filter(l => 
    l.title.toLowerCase().includes(search.toLowerCase()) ||
    l.description.toLowerCase().includes(search.toLowerCase())
  );

  const filteredJobs = jobs.filter(j => 
    j.title.toLowerCase().includes(search.toLowerCase()) ||
    j.description.toLowerCase().includes(search.toLowerCase())
  );

  const filteredUsers = users.filter(u =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.whatsapp.includes(search) ||
    (u.city || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-display font-bold mb-2">Painel Administrativo</h1>
            <p className="text-muted-foreground">Gerencie anúncios, vagas e usuários</p>
          </div>
          <Button onClick={() => navigate('/admin/tech')} variant="outline" className="gap-2">
            <Code2 className="h-4 w-4" />
            Ficha Técnica
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-lg bg-primary/10">
                    <Package className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{stats?.activeListings}</p>
                    <p className="text-sm text-muted-foreground">Anúncios Ativos</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-lg bg-secondary/10">
                    <Briefcase className="h-6 w-6 text-secondary" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{stats?.activeJobs}</p>
                    <p className="text-sm text-muted-foreground">Vagas Ativas</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-lg bg-accent/10">
                    <Users className="h-6 w-6 text-accent-foreground" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{stats?.activeCandidates}</p>
                    <p className="text-sm text-muted-foreground">Candidatos</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-lg bg-muted">
                    <TrendingUp className="h-6 w-6 text-foreground" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{stats?.totalUsers}</p>
                    <p className="text-sm text-muted-foreground">Usuários</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Search */}
        <div className="relative mb-6">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 max-w-md"
          />
        </div>

        {/* Tabs */}
        <Tabs defaultValue="monitor">
          <TabsList className="flex-wrap h-auto gap-1">
            <TabsTrigger value="monitor" className="gap-2">
              <Bot className="h-4 w-4" />
              IA Monitor
            </TabsTrigger>
            <TabsTrigger value="marketing" className="gap-2">
              <Megaphone className="h-4 w-4" />
              IA Marketing
            </TabsTrigger>
            <TabsTrigger value="facebook" className="gap-2">
              <Facebook className="h-4 w-4" />
              Facebook
            </TabsTrigger>
            <TabsTrigger value="listings" className="gap-2">
              <Package className="h-4 w-4" />
              Anúncios ({stats?.totalListings})
            </TabsTrigger>
            <TabsTrigger value="jobs" className="gap-2">
              <Briefcase className="h-4 w-4" />
              Vagas ({stats?.totalJobs})
            </TabsTrigger>
            <TabsTrigger value="candidates" className="gap-2">
              <Users className="h-4 w-4" />
              Candidatos ({stats?.totalCandidates})
            </TabsTrigger>
            <TabsTrigger value="users" className="gap-2">
              <Users className="h-4 w-4" />
              Usuários ({stats?.totalUsers})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="monitor" className="mt-6">
            <AdminDevMonitor />
          </TabsContent>

          <TabsContent value="marketing" className="mt-6">
            <AdminAIMarketing />
          </TabsContent>

          <TabsContent value="facebook" className="mt-6">
            <AdminFacebookPosts />
          </TabsContent>

          <TabsContent value="listings" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Anúncios do Marketplace</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {filteredListings.map((listing) => (
                    <div key={listing.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold">{listing.title}</h3>
                          <Badge variant={listing.status === 'active' ? 'default' : 'secondary'}>
                            {listing.status === 'active' ? 'Ativo' : 'Pausado'}
                          </Badge>
                          <Badge variant="outline">{listing.type === 'produto' ? 'Produto' : 'Serviço'}</Badge>
                        </div>
                        <p className="text-sm text-muted-foreground line-clamp-1">{listing.description}</p>
                        <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Eye className="h-3 w-3" />
                            {listing.views_count} visualizações
                          </span>
                          <span>
                            {formatDistanceToNow(new Date(listing.created_at), { addSuffix: true, locale: ptBR })}
                          </span>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        {listing.status === 'active' ? (
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => updateListingStatus(listing.id, 'paused')}
                          >
                            <Pause className="h-4 w-4" />
                          </Button>
                        ) : (
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => updateListingStatus(listing.id, 'active')}
                          >
                            <Play className="h-4 w-4" />
                          </Button>
                        )}
                        <Button 
                          variant="destructive" 
                          size="sm"
                          onClick={() => deleteListing(listing.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                  {filteredListings.length === 0 && (
                    <p className="text-center text-muted-foreground py-8">Nenhum anúncio encontrado</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="jobs" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Vagas de Emprego</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {filteredJobs.map((job) => (
                    <div key={job.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold">{job.title}</h3>
                          <Badge variant={job.status === 'active' ? 'default' : 'secondary'}>
                            {job.status === 'active' ? 'Ativa' : 'Pausada'}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">{job.company_name || 'Empresa não informada'}</p>
                        <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Eye className="h-3 w-3" />
                            {job.views_count} visualizações
                          </span>
                          <span>
                            {formatDistanceToNow(new Date(job.created_at), { addSuffix: true, locale: ptBR })}
                          </span>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        {job.status === 'active' ? (
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => updateJobStatus(job.id, 'paused')}
                          >
                            <Pause className="h-4 w-4" />
                          </Button>
                        ) : (
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => updateJobStatus(job.id, 'active')}
                          >
                            <Play className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                  {filteredJobs.length === 0 && (
                    <p className="text-center text-muted-foreground py-8">Nenhuma vaga encontrada</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="candidates" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Candidatos</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {candidates.map((candidate) => (
                    <div key={candidate.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold">{candidate.title}</h3>
                          <Badge variant={candidate.is_available ? 'default' : 'secondary'}>
                            {candidate.is_available ? 'Disponível' : 'Indisponível'}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">{candidate.profile?.name}</p>
                        <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Eye className="h-3 w-3" />
                            {candidate.views_count} visualizações
                          </span>
                          <span>
                            {formatDistanceToNow(new Date(candidate.created_at), { addSuffix: true, locale: ptBR })}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                  {candidates.length === 0 && (
                    <p className="text-center text-muted-foreground py-8">Nenhum candidato encontrado</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="users" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Usuários da Plataforma ({filteredUsers.length})</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {filteredUsers.map((user) => (
                    <div key={user.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold">{user.name}</h3>
                          {user.is_blocked && (
                            <Badge variant="destructive">Bloqueado</Badge>
                          )}
                        </div>
                        <div className="flex flex-wrap items-center gap-4 mt-2 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1">📱 {user.whatsapp}</span>
                          {user.city && <span className="flex items-center gap-1">📍 {[user.city, user.region].filter(Boolean).join(', ')}</span>}
                          <span>
                            Cadastro: {formatDistanceToNow(new Date(user.created_at), { addSuffix: true, locale: ptBR })}
                          </span>
                        </div>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          const phone = user.whatsapp.replace(/\D/g, '');
                          window.open(`https://wa.me/${phone}`, '_blank');
                        }}
                      >
                        WhatsApp
                      </Button>
                    </div>
                  ))}
                  {filteredUsers.length === 0 && (
                    <p className="text-center text-muted-foreground py-8">Nenhum usuário encontrado</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
