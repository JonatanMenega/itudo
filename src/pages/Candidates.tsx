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
import { useJobCandidates } from '@/hooks/useJobs';
import { useAuth } from '@/hooks/useAuth';
import { 
  Search, 
  Plus, 
  User, 
  MapPin, 
  Clock, 
  DollarSign,
  GraduationCap,
  MessageCircle,
  Briefcase,
  Star
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { AVAILABILITY_LABELS, type Availability } from '@/types/jobs';

export default function Candidates() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [search, setSearch] = useState('');
  const [availability, setAvailability] = useState<string>('');

  const { data: candidates, isLoading } = useJobCandidates({
    search: search.length > 2 ? search : undefined,
    availability: availability || undefined,
  });

  const formatSalary = (value?: number) => {
    if (!value) return 'A combinar';
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
  };

  const contactWhatsApp = (whatsapp?: string, name?: string, title?: string) => {
    if (!whatsapp) return;
    const phone = whatsapp.replace(/\D/g, '');
    const message = encodeURIComponent(
      `Olá ${name}! Vi seu perfil no *i-tudo* e tenho interesse:\n\n` +
      `👤 *${title}*\n\n` +
      `Gostaria de conversar sobre uma oportunidade.`
    );
    window.open(`https://wa.me/${phone}?text=${message}`, '_blank');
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
                Banco de Talentos
              </h1>
              <p className="text-primary-foreground/80">
                Encontre profissionais qualificados ou cadastre-se para ser encontrado.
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
                    placeholder="Buscar candidatos..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <Select value={availability} onValueChange={setAvailability}>
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="Disponibilidade" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todas</SelectItem>
                    {Object.entries(AVAILABILITY_LABELS).map(([value, label]) => (
                      <SelectItem key={value} value={value}>{label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex gap-2">
                <Button 
                  variant="outline" 
                  onClick={() => navigate('/vagas')}
                  className="gap-2"
                >
                  <Briefcase className="h-4 w-4" />
                  Ver Vagas
                </Button>
                {isAuthenticated && (
                  <Button 
                    onClick={() => navigate('/cadastrar-candidato')}
                    className="gap-2"
                  >
                    <Plus className="h-4 w-4" />
                    Cadastrar-se
                  </Button>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Candidates List */}
        <section className="py-8">
          <div className="container">
            {isLoading ? (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="h-64 bg-muted animate-pulse rounded-lg" />
                ))}
              </div>
            ) : candidates?.length === 0 ? (
              <div className="text-center py-12">
                <User className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-lg text-muted-foreground mb-4">
                  Nenhum candidato encontrado
                </p>
                {isAuthenticated && (
                  <Button onClick={() => navigate('/cadastrar-candidato')}>
                    Seja o primeiro a se cadastrar
                  </Button>
                )}
              </div>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {candidates?.map((candidate, index) => (
                  <motion.div
                    key={candidate.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <Card className="h-full hover:shadow-md transition-shadow">
                      <CardHeader className="pb-2">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="text-lg font-semibold line-clamp-1">{candidate.title}</h3>
                            {isAuthenticated && (
                              <p className="text-sm text-muted-foreground">
                                {candidate.profile?.name}
                              </p>
                            )}
                          </div>
                          <Badge variant="outline" className="shrink-0">
                            {AVAILABILITY_LABELS[candidate.availability as Availability]}
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent className="pb-2">
                        <p className="text-muted-foreground text-sm line-clamp-3 mb-4">
                          {candidate.description}
                        </p>

                        {candidate.skills && candidate.skills.length > 0 && (
                          <div className="flex flex-wrap gap-1 mb-4">
                            {candidate.skills.slice(0, 4).map((skill) => (
                              <Badge key={skill} variant="secondary" className="text-xs">
                                {skill}
                              </Badge>
                            ))}
                            {candidate.skills.length > 4 && (
                              <Badge variant="secondary" className="text-xs">
                                +{candidate.skills.length - 4}
                              </Badge>
                            )}
                          </div>
                        )}

                        <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                          {candidate.experience_years > 0 && (
                            <span className="flex items-center gap-1">
                              <Star className="h-3 w-3" />
                              {candidate.experience_years} anos exp.
                            </span>
                          )}
                          {candidate.education && (
                            <span className="flex items-center gap-1">
                              <GraduationCap className="h-3 w-3" />
                              {candidate.education}
                            </span>
                          )}
                          {(candidate.city || candidate.region) && (
                            <span className="flex items-center gap-1">
                              <MapPin className="h-3 w-3" />
                              {[candidate.city, candidate.region].filter(Boolean).join(', ')}
                            </span>
                          )}
                        </div>

                        <div className="mt-4 flex items-center justify-between text-sm">
                          <span className="flex items-center gap-1 text-primary font-medium">
                            <DollarSign className="h-4 w-4" />
                            {formatSalary(candidate.salary_expectation)}
                          </span>
                          <span className="flex items-center gap-1 text-muted-foreground text-xs">
                            <Clock className="h-3 w-3" />
                            {formatDistanceToNow(new Date(candidate.created_at), { 
                              addSuffix: true, 
                              locale: ptBR 
                            })}
                          </span>
                        </div>
                      </CardContent>
                      <CardFooter className="pt-2 flex gap-2">
                        {isAuthenticated ? (
                          <Button 
                            className="flex-1 gap-2"
                            onClick={() => contactWhatsApp(candidate.profile?.whatsapp, candidate.profile?.name, candidate.title)}
                          >
                            <MessageCircle className="h-4 w-4" />
                            Contato
                          </Button>
                        ) : (
                          <AuthGate className="flex-1" message="Login p/ contato" />
                        )}
                        <ShareButtons
                          listingId={candidate.id}
                          title={candidate.title}
                          description={candidate.description}
                          type="candidate"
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
