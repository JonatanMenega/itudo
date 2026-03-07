import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { useAuth } from '@/hooks/useAuth';
import { useMyListings } from '@/hooks/useListings';
import { useMyJobListings } from '@/hooks/useJobs';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import {
  Plus, Package, Briefcase, Trash2, Edit, Eye, MapPin, Clock, Loader2,
  AlertTriangle
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { Listing } from '@/types/marketplace';

export default function MyProfile() {
  const navigate = useNavigate();
  const { user, profile, isAuthenticated, isLoading: authLoading } = useAuth();
  const { data: myListings, isLoading: listingsLoading, refetch: refetchListings } = useMyListings();
  const { data: myJobs, isLoading: jobsLoading, refetch: refetchJobs } = useMyJobListings();
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const deleteListing = async (id: string) => {
    setDeletingId(id);
    try {
      // Delete images from storage
      const { data: images } = await supabase.from('listing_images').select('url').eq('listing_id', id);
      if (images) {
        for (const img of images) {
          const path = img.url.split('/listings/')[1];
          if (path) await supabase.storage.from('listings').remove([path]);
        }
      }
      await supabase.from('listing_images').delete().eq('listing_id', id);
      await supabase.from('listing_videos').delete().eq('listing_id', id);
      await supabase.from('listing_shares').delete().eq('listing_id', id);
      const { error } = await supabase.from('listings').delete().eq('id', id);
      if (error) throw error;
      toast({ title: 'Anúncio excluído com sucesso!' });
      refetchListings();
    } catch (error: any) {
      toast({ title: 'Erro ao excluir', description: error.message, variant: 'destructive' });
    } finally {
      setDeletingId(null);
    }
  };

  const deleteJob = async (id: string) => {
    setDeletingId(id);
    try {
      const { error } = await supabase.from('job_listings').delete().eq('id', id);
      if (error) throw error;
      toast({ title: 'Vaga excluída com sucesso!' });
      refetchJobs();
    } catch (error: any) {
      toast({ title: 'Erro ao excluir', description: error.message, variant: 'destructive' });
    } finally {
      setDeletingId(null);
    }
  };

  const toggleListingStatus = async (listing: Listing) => {
    const newStatus = listing.status === 'active' ? 'paused' : 'active';
    const { error } = await supabase.from('listings').update({ status: newStatus }).eq('id', listing.id);
    if (error) {
      toast({ title: 'Erro ao alterar status', variant: 'destructive' });
    } else {
      toast({ title: newStatus === 'active' ? 'Anúncio ativado!' : 'Anúncio pausado!' });
      refetchListings();
    }
  };

  const formatPrice = (price?: number) => {
    if (!price) return null;
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(price);
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAuthenticated) {
    navigate('/auth');
    return null;
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <main className="flex-1 py-8">
        <div className="container max-w-4xl">
          {/* Profile info */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <Card className="mb-8">
              <CardContent className="pt-6">
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                  <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                    <span className="text-2xl font-bold text-primary">
                      {profile?.name?.charAt(0)?.toUpperCase() || user?.email?.charAt(0)?.toUpperCase()}
                    </span>
                  </div>
                  <div className="flex-1">
                    <h1 className="text-2xl font-bold">{profile?.name || 'Meu Perfil'}</h1>
                    <p className="text-muted-foreground">{user?.email}</p>
                    {profile && (
                      <div className="flex flex-wrap gap-3 mt-2 text-sm text-muted-foreground">
                        {profile.whatsapp && <span>📱 {profile.whatsapp}</span>}
                        {(profile.city || profile.region) && (
                          <span className="flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            {[profile.city, profile.region].filter(Boolean).join(', ')}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Button onClick={() => navigate('/novo-anuncio')} className="gap-2">
                      <Plus className="h-4 w-4" />
                      Novo Anúncio
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Tabs */}
          <Tabs defaultValue="listings">
            <TabsList className="mb-4">
              <TabsTrigger value="listings" className="gap-2">
                <Package className="h-4 w-4" />
                Meus Anúncios ({myListings?.length || 0})
              </TabsTrigger>
              <TabsTrigger value="jobs" className="gap-2">
                <Briefcase className="h-4 w-4" />
                Minhas Vagas ({myJobs?.length || 0})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="listings">
              {listingsLoading ? (
                <div className="space-y-3">
                  {[...Array(3)].map((_, i) => <div key={i} className="h-24 bg-muted animate-pulse rounded-lg" />)}
                </div>
              ) : !myListings?.length ? (
                <Card>
                  <CardContent className="py-12 text-center">
                    <Package className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                    <p className="text-muted-foreground mb-4">Você ainda não tem anúncios</p>
                    <Button onClick={() => navigate('/novo-anuncio')}>Criar Primeiro Anúncio</Button>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-3">
                  {myListings.map((listing: any, index: number) => (
                    <motion.div
                      key={listing.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                    >
                      <Card className="hover:shadow-md transition-shadow">
                        <CardContent className="py-4">
                          <div className="flex items-center gap-4">
                            {listing.images?.[0] ? (
                              <img src={listing.images[0].url} alt="" className="w-20 h-20 rounded-lg object-cover shrink-0" />
                            ) : (
                              <div className="w-20 h-20 rounded-lg bg-muted flex items-center justify-center shrink-0">
                                <Package className="h-8 w-8 text-muted-foreground" />
                              </div>
                            )}
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1">
                                <h3 className="font-semibold truncate">{listing.title}</h3>
                                <Badge variant={listing.status === 'active' ? 'default' : 'secondary'} className="shrink-0">
                                  {listing.status === 'active' ? 'Ativo' : listing.status === 'paused' ? 'Pausado' : listing.status}
                                </Badge>
                              </div>
                              {listing.price && <p className="text-primary font-semibold">{formatPrice(listing.price)}</p>}
                              <div className="flex gap-3 text-xs text-muted-foreground mt-1">
                                <span className="flex items-center gap-1"><Eye className="h-3 w-3" />{listing.views_count || 0}</span>
                                <span className="flex items-center gap-1">
                                  <Clock className="h-3 w-3" />
                                  {formatDistanceToNow(new Date(listing.created_at), { addSuffix: true, locale: ptBR })}
                                </span>
                              </div>
                            </div>
                            <div className="flex gap-1 shrink-0">
                              <Button variant="ghost" size="icon" onClick={() => navigate(`/anuncio/${listing.id}`)}>
                                <Eye className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => toggleListingStatus(listing)}
                              >
                                {listing.status === 'active' ? '⏸️' : '▶️'}
                              </Button>
                              <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive">
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                  <AlertDialogHeader>
                                    <AlertDialogTitle className="flex items-center gap-2">
                                      <AlertTriangle className="h-5 w-5 text-destructive" />
                                      Excluir anúncio?
                                    </AlertDialogTitle>
                                    <AlertDialogDescription>
                                      Esta ação não pode ser desfeita. O anúncio "{listing.title}" será removido permanentemente.
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                    <AlertDialogAction
                                      onClick={() => deleteListing(listing.id)}
                                      className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                    >
                                      {deletingId === listing.id ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Excluir'}
                                    </AlertDialogAction>
                                  </AlertDialogFooter>
                                </AlertDialogContent>
                              </AlertDialog>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="jobs">
              {jobsLoading ? (
                <div className="space-y-3">
                  {[...Array(3)].map((_, i) => <div key={i} className="h-24 bg-muted animate-pulse rounded-lg" />)}
                </div>
              ) : !myJobs?.length ? (
                <Card>
                  <CardContent className="py-12 text-center">
                    <Briefcase className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                    <p className="text-muted-foreground mb-4">Você ainda não publicou vagas</p>
                    <Button onClick={() => navigate('/nova-vaga')}>Publicar Vaga</Button>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-3">
                  {myJobs.map((job: any, index: number) => (
                    <motion.div
                      key={job.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                    >
                      <Card className="hover:shadow-md transition-shadow">
                        <CardContent className="py-4">
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                              <Briefcase className="h-6 w-6 text-primary" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <h3 className="font-semibold truncate">{job.title}</h3>
                              {job.company_name && <p className="text-sm text-muted-foreground">{job.company_name}</p>}
                              <span className="text-xs text-muted-foreground">
                                {formatDistanceToNow(new Date(job.created_at), { addSuffix: true, locale: ptBR })}
                              </span>
                            </div>
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive">
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Excluir vaga?</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    A vaga "{job.title}" será removida permanentemente.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                  <AlertDialogAction
                                    onClick={() => deleteJob(job.id)}
                                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                  >
                                    {deletingId === job.id ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Excluir'}
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </main>

      <Footer />
    </div>
  );
}
