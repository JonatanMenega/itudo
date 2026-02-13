import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { ShareAppButton } from '@/components/ShareAppButton';
import itudoLogo from '@/assets/itudo-logo.png';
import { 
  Package, 
  Briefcase, 
  Users, 
  Wrench,
  ShoppingBag,
  MessageCircle,
  ArrowRight,
  CheckCircle2,
  Search,
  UserPlus,
  Share2,
  Zap
} from 'lucide-react';

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden bg-gradient-to-br from-[hsl(0,0%,8%)] via-[hsl(0,0%,12%)] to-[hsl(0,72%,20%)] text-white py-20 md:py-28">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,hsl(0_72%_50%/0.15),transparent_60%)]"></div>
          
          <div className="container relative">
            <div className="max-w-4xl mx-auto text-center">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
              >
                <img 
                  src={itudoLogo} 
                  alt="iTudo" 
                  className="h-28 w-28 mx-auto mb-6 rounded-2xl shadow-2xl"
                />
                <h1 className="text-4xl md:text-6xl font-display font-bold mb-4 leading-tight">
                  iTudo
                </h1>
                <p className="text-xl md:text-2xl text-white/90 mb-3 font-medium">
                  Aqui você encontra tudo o que precisa
                </p>
                <p className="text-base md:text-lg text-white/70 mb-8 max-w-2xl mx-auto">
                  Produtos, serviços, vagas de emprego e banco de talentos — tudo em um único lugar. 
                  Os interessados entram em contato direto com você!
                </p>
                <div className="flex flex-col sm:flex-row gap-3 justify-center items-center">
                  <Button asChild size="lg" className="gap-2 text-base bg-destructive hover:bg-destructive/90">
                    <Link to="/marketplace">
                      <ShoppingBag className="h-5 w-5" />
                      Explorar Marketplace
                    </Link>
                  </Button>
                  <Button asChild size="lg" variant="outline" className="gap-2 text-base bg-transparent border-white/30 text-white hover:bg-white/10">
                    <Link to="/vagas">
                      <Briefcase className="h-5 w-5" />
                      Ver Vagas
                    </Link>
                  </Button>
                  <ShareAppButton />
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Highlight Cards */}
        <section className="py-16 md:py-20">
          <div className="container">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-display font-bold mb-3">
                O que você pode fazer no <span className="text-destructive">iTudo</span>?
              </h2>
              <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
                Uma plataforma completa para quem quer vender, comprar, contratar ou ser contratado.
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {/* Venda Produtos */}
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0 }}>
                <Link to="/marketplace">
                  <Card className="h-full hover:shadow-xl transition-all hover:-translate-y-1 group cursor-pointer border-t-4 border-t-destructive">
                    <CardContent className="p-6">
                      <div className="w-14 h-14 rounded-xl bg-destructive/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                        <ShoppingBag className="h-7 w-7 text-destructive" />
                      </div>
                      <h3 className="text-lg font-bold mb-2">Venda seus Produtos</h3>
                      <p className="text-muted-foreground text-sm mb-3">
                        Publique seus produtos e venda rápido! Os compradores entram em contato direto com você pelo WhatsApp.
                      </p>
                      <span className="text-destructive font-medium text-sm flex items-center gap-1">
                        Anunciar agora <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                      </span>
                    </CardContent>
                  </Card>
                </Link>
              </motion.div>

              {/* Ofereça Serviços */}
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
                <Link to="/marketplace">
                  <Card className="h-full hover:shadow-xl transition-all hover:-translate-y-1 group cursor-pointer border-t-4 border-t-secondary">
                    <CardContent className="p-6">
                      <div className="w-14 h-14 rounded-xl bg-secondary/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                        <Wrench className="h-7 w-7 text-secondary" />
                      </div>
                      <h3 className="text-lg font-bold mb-2">Ofereça seus Serviços</h3>
                      <p className="text-muted-foreground text-sm mb-3">
                        Divulgue seus serviços profissionais. Os interessados entrarão em contato diretamente com você!
                      </p>
                      <span className="text-secondary font-medium text-sm flex items-center gap-1">
                        Divulgar serviço <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                      </span>
                    </CardContent>
                  </Card>
                </Link>
              </motion.div>

              {/* Publique Vagas */}
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                <Link to="/vagas">
                  <Card className="h-full hover:shadow-xl transition-all hover:-translate-y-1 group cursor-pointer border-t-4 border-t-primary">
                    <CardContent className="p-6">
                      <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                        <Briefcase className="h-7 w-7 text-primary" />
                      </div>
                      <h3 className="text-lg font-bold mb-2">Publique Vagas</h3>
                      <p className="text-muted-foreground text-sm mb-3">
                        Profissionais de RH: publiquem suas vagas aqui e alcancem os melhores candidatos da região!
                      </p>
                      <span className="text-primary font-medium text-sm flex items-center gap-1">
                        Publicar vaga <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                      </span>
                    </CardContent>
                  </Card>
                </Link>
              </motion.div>

              {/* Banco de Talentos */}
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
                <Link to="/candidatos">
                  <Card className="h-full hover:shadow-xl transition-all hover:-translate-y-1 group cursor-pointer border-t-4 border-t-accent">
                    <CardContent className="p-6">
                      <div className="w-14 h-14 rounded-xl bg-accent/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                        <Users className="h-7 w-7 text-accent-foreground" />
                      </div>
                      <h3 className="text-lg font-bold mb-2">Banco de Talentos</h3>
                      <p className="text-muted-foreground text-sm mb-3">
                        Recrutadores: busquem profissionais qualificados no nosso banco de talentos com filtros avançados.
                      </p>
                      <span className="text-accent-foreground font-medium text-sm flex items-center gap-1">
                        Buscar talentos <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                      </span>
                    </CardContent>
                  </Card>
                </Link>
              </motion.div>
            </div>
          </div>
        </section>

        {/* RH Section */}
        <section className="py-16 md:py-20 bg-muted/50">
          <div className="container">
            <div className="grid md:grid-cols-2 gap-12 items-center">
              <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }}>
                <span className="inline-block px-3 py-1 text-xs font-bold uppercase tracking-wider bg-primary/10 text-primary rounded-full mb-4">
                  Para profissionais de RH
                </span>
                <h2 className="text-3xl md:text-4xl font-display font-bold mb-4">
                  Encontre os melhores talentos para sua empresa
                </h2>
                <p className="text-muted-foreground text-lg mb-6">
                  O iTudo oferece um <strong>banco de talentos completo</strong> onde você pode buscar profissionais qualificados 
                  por habilidades, experiência e disponibilidade. Publique suas vagas e receba candidaturas diretamente.
                </p>
                <ul className="space-y-3 mb-8">
                  {[
                    'Publique vagas gratuitamente',
                    'Acesse banco de talentos com filtros',
                    'Receba candidaturas diretamente',
                    'Contato direto via WhatsApp',
                  ].map((item, i) => (
                    <li key={i} className="flex items-center gap-3 text-sm">
                      <CheckCircle2 className="h-5 w-5 text-primary flex-shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <div className="flex flex-wrap gap-3">
                  <Button asChild className="gap-2">
                    <Link to="/nova-vaga">
                      <Briefcase className="h-4 w-4" />
                      Publicar Vaga
                    </Link>
                  </Button>
                  <Button asChild variant="outline" className="gap-2">
                    <Link to="/candidatos">
                      <Search className="h-4 w-4" />
                      Buscar Talentos
                    </Link>
                  </Button>
                </div>
              </motion.div>

              <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5, delay: 0.2 }} className="grid grid-cols-2 gap-4">
                <Card className="p-5 bg-primary text-primary-foreground">
                  <Briefcase className="h-8 w-8 mb-3" />
                  <p className="text-2xl font-bold">Vagas</p>
                  <p className="text-sm text-primary-foreground/80">Publique e gerencie</p>
                </Card>
                <Card className="p-5 bg-destructive text-white">
                  <Users className="h-8 w-8 mb-3" />
                  <p className="text-2xl font-bold">Talentos</p>
                  <p className="text-sm text-white/80">Busque profissionais</p>
                </Card>
                <Card className="p-5 bg-secondary text-secondary-foreground col-span-2">
                  <MessageCircle className="h-8 w-8 mb-3" />
                  <p className="text-2xl font-bold">Contato Direto</p>
                  <p className="text-sm text-secondary-foreground/80">Fale diretamente com candidatos pelo WhatsApp</p>
                </Card>
              </motion.div>
            </div>
          </div>
        </section>

        {/* How it works */}
        <section className="py-16 md:py-20">
          <div className="container">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-display font-bold mb-3">
                Como funciona?
              </h2>
              <p className="text-muted-foreground text-lg">Simples, rápido e direto ao ponto.</p>
            </div>

            <div className="grid md:grid-cols-4 gap-8">
              {[
                { icon: UserPlus, title: 'Crie sua conta', desc: 'Cadastre-se gratuitamente em segundos.' },
                { icon: Package, title: 'Publique', desc: 'Anuncie produtos, serviços ou vagas.' },
                { icon: MessageCircle, title: 'Receba contatos', desc: 'Interessados falam direto com você via WhatsApp.' },
                { icon: Zap, title: 'Feche negócios', desc: 'Negocie diretamente, sem intermediários.' },
              ].map((step, i) => (
                <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className="text-center">
                  <div className="w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center mx-auto mb-4">
                    <step.icon className="h-8 w-8 text-destructive" />
                  </div>
                  <div className="w-8 h-8 rounded-full bg-destructive text-white flex items-center justify-center mx-auto mb-3 text-sm font-bold -mt-2">
                    {i + 1}
                  </div>
                  <h3 className="font-bold mb-1">{step.title}</h3>
                  <p className="text-muted-foreground text-sm">{step.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-16 bg-gradient-to-r from-[hsl(0,72%,45%)] to-[hsl(0,72%,35%)] text-white">
          <div className="container">
            <div className="text-center max-w-2xl mx-auto">
              <h2 className="text-3xl md:text-4xl font-display font-bold mb-4">
                Pronto para começar?
              </h2>
              <p className="text-lg text-white/90 mb-8">
                Crie sua conta gratuitamente e comece a anunciar seus produtos, serviços ou vagas agora mesmo.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button asChild size="lg" className="gap-2 bg-white text-destructive hover:bg-white/90 font-bold">
                  <Link to="/auth">
                    Criar Conta Grátis
                    <ArrowRight className="h-5 w-5" />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline" className="gap-2 bg-transparent border-white/40 text-white hover:bg-white/10">
                  <Link to="/marketplace">
                    Explorar Marketplace
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
