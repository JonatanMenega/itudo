import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { ShareButtons } from '@/components/ShareButtons';
import { AuthGate } from '@/components/AuthGate';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { useJobListings } from '@/hooks/useJobs';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import {
  Search, 
  Plus, 
  Briefcase, 
  MapPin, 
  Clock, 
  DollarSign,
  Building,
  MessageCircle,
  Users
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { JOB_TYPE_LABELS, type JobType } from '@/types/jobs';

export default function Jobs() {
  const navigate = useNavigate();
  const { isAuthenticated, profile } = useAuth();
  const { toast } = useToast();
  const [search, setSearch] = useState('');
  const [jobType, setJobType] = useState<string>('');

  const { data: jobs, isLoading } = useJobListings({
    search: search.length > 2 ? search : undefined,
    job_type: jobType || undefined,
  });

  const formatSalary = (min?: number, max?: number) => {
    const format = (value: number) => 
      new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
    
    if (min && max) return `${format(min)} - ${format(max)}`;
    if (min) return `A partir de ${format(min)}`;
    if (max) return `Até ${format(max)}`;
    return 'A combinar';
  };

  const handleApply = (whatsapp?: string, title?: string) => {
    if (!isAuthenticated) {
      navigate('/auth');
      return;
    }
    if (!whatsapp) {
      toast({ title: 'Contato indisponível', description: 'O anunciante não possui WhatsApp cadastrado.', variant: 'destructive' });
      return;
    }
    if (!profile) {
      toast({ title: 'Perfil incompleto', description: 'Complete seu cadastro antes de se candidatar.', variant: 'destructive' });
      return;
    }
    const phone = whatsapp.replace(/\D/g, '');
    const message = encodeURIComponent(
      `🔔 *Nova Candidatura - i-tudo*\n\n` +
      `Vaga: *${title}*\n\n` +
      `👤 *Dados do Candidato:*\n` +
      `Nome: ${profile.name}\n` +
      `WhatsApp: ${profile.whatsapp}\n` +
      `Cidade: ${profile.city || 'Não informada'}\n` +
      `Região: ${profile.region || 'Não informada'}\n\n` +
      `Olá! Tenho interesse nesta vaga e gostaria de me candidatar.`
    );
    window.open(`https://wa.me/${phone}?text=${message}`, '_blank');
    toast({ title: 'Candidatura enviada!', description: 'Uma mensagem foi aberta no WhatsApp com seus dados.' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <main className="flex-1">
        {/* Hero */}
        <section className="bg-gradient-dark text-primary-foreground py-12">
          <div className="container">
            <div className="max-w-2xl">
              <h1 className="text-3xl md:text-4xl font-display font-bold mb-4">
                Vagas de Emprego
              </h1>
              <p className="text-primary-foreground/80">
                Encontre oportunidades de trabalho ou publique sua vaga.
              </p>
            </div>
          </div>
        </section>

        {/* Filters */}
        <section className="border-b bg-card sticky top-16 z-10">
          <div className="container py-4">
            <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
              <div className="flex gap-2 w-full sm:w-auto">
                <div className="relative flex-1 sm:w-80">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Buscar vagas..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <Select value={jobType} onValueChange={setJobType}>
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="Tipo" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos</SelectItem>
                    {Object.entries(JOB_TYPE_LABELS).map(([value, label]) => (
                      <SelectItem key={value} value={value}>{label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex gap-2">
                <Button 
                  variant="outline" 
                  onClick={() => navigate('/candidatos')}
                  className="gap-2"
                >
                  <Users className="h-4 w-4" />
                  Ver Candidatos
                </Button>
                {isAuthenticated && (
                  <Button 
                    onClick={() => navigate('/nova-vaga')}
                    className="gap-2"
                  >
                    <Plus className="h-4 w-4" />
                    Publicar Vaga
                  </Button>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Job Listings */}
        <section className="py-8">
          <div className="container">
            {isLoading ? (
              <div className="grid gap-4">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="h-40 bg-muted animate-pulse rounded-lg" />
                ))}
              </div>
            ) : jobs?.length === 0 ? (
              <div className="text-center py-12">
                <Briefcase className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-lg text-muted-foreground mb-4">
                  Nenhuma vaga encontrada
                </p>
                {isAuthenticated && (
                  <Button onClick={() => navigate('/nova-vaga')}>
                    Seja o primeiro a publicar
                  </Button>
                )}
              </div>
            ) : (
              <div className="grid gap-4">
                {jobs?.map((job, index) => (
                  <motion.div
                    key={job.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <Card className="hover:shadow-md transition-shadow">
                      <CardHeader className="pb-2">
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                          <div>
                            <h3 className="text-xl font-semibold">{job.title}</h3>
                            {job.company_name && (
                              <p className="text-muted-foreground flex items-center gap-1 mt-1">
                                <Building className="h-4 w-4" />
                                {job.company_name}
                              </p>
                            )}
                          </div>
                          <div className="flex flex-wrap gap-2">
                            <Badge>{JOB_TYPE_LABELS[job.job_type as JobType]}</Badge>
                            <Badge variant="outline" className="gap-1">
                              <DollarSign className="h-3 w-3" />
                              {formatSalary(job.salary_min, job.salary_max)}
                            </Badge>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="pb-2">
                        <p className="text-muted-foreground line-clamp-2">
                          {job.description}
                        </p>
                        <div className="flex flex-wrap gap-4 mt-4 text-sm text-muted-foreground">
                          {(job.city || job.region) && (
                            <span className="flex items-center gap-1">
                              <MapPin className="h-4 w-4" />
                              {[job.city, job.region].filter(Boolean).join(', ')}
                            </span>
                          )}
                          <span className="flex items-center gap-1">
                            <Clock className="h-4 w-4" />
                            {formatDistanceToNow(new Date(job.created_at), { 
                              addSuffix: true, 
                              locale: ptBR 
                            })}
                          </span>
                        </div>
                      </CardContent>
                      <CardFooter className="pt-2 flex gap-2">
                        {isAuthenticated ? (
                          <Button 
                            className="gap-2"
                            onClick={() => handleApply(job.profile?.whatsapp, job.title)}
                          >
                            <MessageCircle className="h-4 w-4" />
                            Candidatar-se
                          </Button>
                        ) : (
                          <AuthGate message="Login para candidatar-se" />
                        )}
                        <ShareButtons
                          listingId={job.id}
                          title={`Vaga: ${job.title}`}
                          description={job.description}
                          type="job"
                        />
                      </CardFooter>
                    </Card>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
