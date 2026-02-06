import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { 
  Package, 
  Briefcase, 
  Users, 
  TrendingUp,
  Shield,
  MessageCircle,
  ArrowRight,
  CheckCircle2
} from 'lucide-react';

const features = [
  {
    icon: Package,
    title: 'Marketplace',
    description: 'Anuncie e encontre produtos e serviços do setor SOG.',
    href: '/marketplace',
    color: 'bg-primary',
  },
  {
    icon: Briefcase,
    title: 'Vagas de Emprego',
    description: 'Publique vagas e encontre oportunidades de trabalho.',
    href: '/vagas',
    color: 'bg-secondary',
  },
  {
    icon: Users,
    title: 'Banco de Talentos',
    description: 'Cadastre-se e seja encontrado por empresas.',
    href: '/candidatos',
    color: 'bg-accent',
  },
];

const benefits = [
  'Sem spam no grupo do WhatsApp',
  'Anúncios organizados por categoria',
  'Negociações privadas e seguras',
  'Controle anti-spam com IA',
  'Compartilhamento para redes sociais',
  'Vagas e talentos conectados',
];

const stats = [
  { label: 'Membros Ativos', value: '140+' },
  { label: 'Categorias', value: '10+' },
  { label: 'Negociações Privadas', value: '100%' },
];

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden bg-gradient-dark text-primary-foreground py-20 md:py-32">
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMiIvPjwvZz48L2c+PC9zdmc+')] opacity-50"></div>
          
          <div className="container relative">
            <div className="max-w-3xl mx-auto text-center">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
              >
                <span className="inline-block px-4 py-1.5 mb-6 text-sm font-medium bg-primary/20 rounded-full border border-primary/30">
                  Marketplace Interno do Grupo SOG
                </span>
                <h1 className="text-4xl md:text-6xl font-display font-bold mb-6 leading-tight">
                  Negocie com segurança.{' '}
                  <span className="text-gradient bg-gradient-hero">Sem spam.</span>
                </h1>
                <p className="text-lg md:text-xl text-primary-foreground/80 mb-8 max-w-2xl mx-auto">
                  Centralize seus anúncios de produtos, serviços e vagas em um único lugar. 
                  Mantenha o grupo do WhatsApp limpo e organizado.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Button asChild size="lg" className="gap-2 text-base">
                    <Link to="/marketplace">
                      <Package className="h-5 w-5" />
                      Ver Marketplace
                    </Link>
                  </Button>
                  <Button asChild size="lg" variant="outline" className="gap-2 text-base bg-transparent border-primary-foreground/30 hover:bg-primary-foreground/10">
                    <Link to="/auth">
                      Criar Conta Grátis
                      <ArrowRight className="h-5 w-5" />
                    </Link>
                  </Button>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Stats Section */}
        <section className="py-12 bg-muted/50">
          <div className="container">
            <div className="grid grid-cols-3 gap-8">
              {stats.map((stat, index) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="text-center"
                >
                  <p className="text-3xl md:text-4xl font-display font-bold text-primary">{stat.value}</p>
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-20">
          <div className="container">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-display font-bold mb-4">
                Tudo que você precisa
              </h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Ferramentas completas para comprar, vender, contratar e encontrar oportunidades.
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              {features.map((feature, index) => {
                const Icon = feature.icon;
                return (
                  <motion.div
                    key={feature.title}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <Link to={feature.href}>
                      <Card className="h-full hover:shadow-lg transition-all hover:-translate-y-1 group cursor-pointer">
                        <CardContent className="p-6">
                          <div className={`w-12 h-12 rounded-xl ${feature.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                            <Icon className="h-6 w-6 text-primary-foreground" />
                          </div>
                          <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                          <p className="text-muted-foreground">{feature.description}</p>
                          <div className="mt-4 flex items-center text-primary font-medium">
                            Acessar
                            <ArrowRight className="h-4 w-4 ml-2 group-hover:translate-x-1 transition-transform" />
                          </div>
                        </CardContent>
                      </Card>
                    </Link>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Benefits Section */}
        <section className="py-20 bg-muted/50">
          <div className="container">
            <div className="grid md:grid-cols-2 gap-12 items-center">
              <div>
                <h2 className="text-3xl md:text-4xl font-display font-bold mb-6">
                  Por que usar o{' '}
                  <span className="text-primary">SOG Marketplace?</span>
                </h2>
                <p className="text-lg text-muted-foreground mb-8">
                  Criamos uma plataforma pensada especificamente para as necessidades do nosso grupo, 
                  eliminando o spam e organizando todas as ofertas em um só lugar.
                </p>
                <ul className="space-y-4">
                  {benefits.map((benefit, index) => (
                    <motion.li
                      key={benefit}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="flex items-center gap-3"
                    >
                      <CheckCircle2 className="h-5 w-5 text-primary flex-shrink-0" />
                      <span>{benefit}</span>
                    </motion.li>
                  ))}
                </ul>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Card className="p-6 bg-primary text-primary-foreground">
                  <Shield className="h-8 w-8 mb-4" />
                  <h3 className="font-semibold mb-2">Segurança</h3>
                  <p className="text-sm text-primary-foreground/80">Negociações privadas e controle de acesso</p>
                </Card>
                <Card className="p-6 bg-secondary text-secondary-foreground">
                  <MessageCircle className="h-8 w-8 mb-4" />
                  <h3 className="font-semibold mb-2">WhatsApp</h3>
                  <p className="text-sm text-secondary-foreground/80">Contato direto com o anunciante</p>
                </Card>
                <Card className="p-6 bg-accent text-accent-foreground col-span-2">
                  <TrendingUp className="h-8 w-8 mb-4" />
                  <h3 className="font-semibold mb-2">Crescimento</h3>
                  <p className="text-sm text-accent-foreground/80">Expanda seus negócios dentro do grupo</p>
                </Card>
              </div>
            </div>
          </div>
        </section>

        {/* WhatsApp Group Section */}
        <section className="py-16 bg-gradient-to-r from-green-600 to-green-500 text-white">
          <div className="container">
            <div className="text-center max-w-2xl mx-auto">
              <MessageCircle className="h-12 w-12 mx-auto mb-4" />
              <h2 className="text-3xl md:text-4xl font-display font-bold mb-4">
                Entre no Grupo do WhatsApp
              </h2>
              <p className="text-lg text-white/90 mb-6">
                Participe do nosso grupo exclusivo e fique por dentro de todas as novidades do setor SOG.
              </p>
              <Button asChild size="lg" className="gap-2 bg-white text-green-600 hover:bg-white/90">
                <a 
                  href="https://chat.whatsapp.com/F88MqOZKJcQDxTKj4d6ee0" 
                  target="_blank" 
                  rel="noopener noreferrer"
                >
                  <MessageCircle className="h-5 w-5" />
                  Entrar no Grupo
                </a>
              </Button>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20">
          <div className="container">
            <div className="text-center max-w-2xl mx-auto">
              <h2 className="text-3xl md:text-4xl font-display font-bold mb-6">
                Pronto para começar?
              </h2>
              <p className="text-lg text-muted-foreground mb-8">
                Crie sua conta gratuitamente e comece a anunciar seus produtos e serviços hoje mesmo.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button asChild size="lg" className="gap-2">
                  <Link to="/auth">
                    Criar Conta
                    <ArrowRight className="h-5 w-5" />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline">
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
