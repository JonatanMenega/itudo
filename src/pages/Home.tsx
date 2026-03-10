import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { HeroCarousel } from '@/components/HeroCarousel';
import { useListings } from '@/hooks/useListings';
import { SEOHead } from '@/components/SEO';
import itudoLogo from '@/assets/itudo-logo.png';
import securityBadge from '@/assets/security-badge.png';
import itudoAutoBanner from '@/assets/itudo-auto-banner.jpg';
import { 
  ShoppingCart, 
  Wrench, 
  Briefcase, 
  Car,
  ArrowRight,
  Heart,
  Sparkles,
  ShieldCheck,
  Star,
  Zap,
  Users,
  TrendingUp
} from 'lucide-react';

const features = [
  { icon: ShieldCheck, title: 'Segurança Total', desc: 'Veículos autenticados via cautelar com IA' },
  { icon: Zap, title: '100% Gratuito', desc: 'Anuncie sem nenhum custo' },
  { icon: Users, title: 'Comunidade Ativa', desc: 'Milhares de membros conectados' },
  { icon: TrendingUp, title: 'Oportunidades Reais', desc: 'Vagas, produtos e serviços verificados' },
];

const categories = [
  {
    icon: ShoppingCart,
    title: 'Marketplace',
    desc: 'Produtos e serviços com as melhores ofertas da comunidade',
    href: '/marketplace',
    gradient: 'from-[hsl(168,76%,36%)] to-[hsl(168,76%,28%)]',
  },
  {
    icon: Car,
    title: 'i-tudo AUTO',
    desc: 'Veículos autenticados com verificação cautelar por IA',
    href: '/auto',
    gradient: 'from-[hsl(120,100%,20%)] to-[hsl(120,100%,15%)]',
  },
  {
    icon: Briefcase,
    title: 'Vagas de Emprego',
    desc: 'Oportunidades exclusivas publicadas pela comunidade',
    href: '/vagas',
    gradient: 'from-[hsl(45,93%,48%)] to-[hsl(45,93%,38%)]',
  },
  {
    icon: Wrench,
    title: 'Banco de Talentos',
    desc: 'Encontre profissionais qualificados para qualquer serviço',
    href: '/candidatos',
    gradient: 'from-[hsl(15,90%,55%)] to-[hsl(15,90%,45%)]',
  },
];

export default function Home() {
  const { data: listings } = useListings({});

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <SEOHead
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          name: 'i-tudo',
          url: 'https://group-biz-link.lovable.app',
          description: 'Marketplace de produtos e serviços, veículos com vistoria cautelar, vagas de emprego e banco de talentos. 100% gratuito.',
          potentialAction: {
            '@type': 'SearchAction',
            target: 'https://group-biz-link.lovable.app/marketplace?q={search_term_string}',
            'query-input': 'required name=search_term_string',
          },
        }}
      />
      <Header />
      
      <main className="flex-1">
        {/* === HERO PRINCIPAL - PREMIUM === */}
        <section className="relative overflow-hidden bg-gradient-to-br from-[hsl(0,0%,5%)] via-[hsl(0,0%,8%)] to-[hsl(220,20%,12%)] text-white">
          {/* Subtle luxury pattern */}
          <div className="absolute inset-0 opacity-[0.03]"
            style={{ 
              backgroundImage: 'linear-gradient(45deg, transparent 45%, rgba(255,215,0,0.1) 50%, transparent 55%)',
              backgroundSize: '30px 30px'
            }}
          />
          
          {/* Glow effects */}
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[hsl(45,100%,50%)] rounded-full blur-[150px] opacity-[0.08]" />
          <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-[hsl(168,76%,36%)] rounded-full blur-[120px] opacity-[0.06]" />

          <div className="container relative py-20 md:py-28 lg:py-36">
            <div className="text-center max-w-5xl mx-auto">
              {/* Logo em destaque — elegante e suave */}
              <motion.div
                initial={{ opacity: 0, y: -60 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1, type: 'spring', stiffness: 40, damping: 12 }}
                className="mb-10"
              >
                <motion.div 
                  className="relative inline-block"
                  animate={{ y: [0, -8, 0] }}
                  transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                >
                  {/* Soft glow behind logo */}
                  <motion.div
                    animate={{ opacity: [0.4, 0.7, 0.4] }}
                    transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                    className="absolute inset-0 bg-[hsl(0,80%,50%)] rounded-full blur-[80px] -z-10"
                    style={{ transform: 'scale(1.2)' }}
                  />
                  
                  <img 
                    src={itudoLogo} 
                    alt="i-tudo" 
                    className="h-44 w-44 md:h-60 md:w-60 lg:h-72 lg:w-72 mx-auto object-contain rounded-3xl"
                    style={{ 
                      mixBlendMode: 'lighten',
                      filter: 'drop-shadow(0 0 2px rgba(255,255,255,0.9)) drop-shadow(0 0 15px rgba(255,255,255,0.3)) drop-shadow(0 20px 40px rgba(0,0,0,0.5))',
                    }}
                  />
                </motion.div>
              </motion.div>

              {/* Main title - 3D Premium */}
              <motion.h1
                initial={{ opacity: 0, y: 40, rotateX: 30 }}
                animate={{ opacity: 1, y: 0, rotateX: 0 }}
                transition={{ delay: 0.2, duration: 0.8, type: 'spring', stiffness: 60 }}
                className="text-6xl md:text-8xl lg:text-9xl font-display font-black mb-6 tracking-tighter"
                style={{
                  background: 'linear-gradient(180deg, #FFFFFF 0%, #C0C0C0 50%, #808080 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  textShadow: '0 8px 30px rgba(0,0,0,0.8)',
                  filter: 'drop-shadow(0 4px 8px rgba(255,255,255,0.1))'
                }}
              >
                i-tudo
              </motion.h1>

              {/* Tagline */}
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4, duration: 0.6 }}
                className="text-xl md:text-2xl lg:text-3xl font-light text-white/80 mb-10 tracking-wide"
              >
                A plataforma premium da comunidade
              </motion.p>

              {/* Cinematic FREE banner */}
              <motion.div
                initial={{ opacity: 0, scale: 0.6 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.6, duration: 1, type: 'spring', stiffness: 70 }}
                className="mb-12 relative"
              >
                <motion.div
                  animate={{ 
                    textShadow: [
                      '0 0 40px rgba(255,215,0,0.4), 0 0 80px rgba(255,215,0,0.2)',
                      '0 0 60px rgba(255,215,0,0.6), 0 0 100px rgba(255,215,0,0.3)',
                      '0 0 40px rgba(255,215,0,0.4), 0 0 80px rgba(255,215,0,0.2)',
                    ]
                  }}
                  transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                  className="text-3xl md:text-5xl lg:text-6xl font-display font-black uppercase tracking-tight"
                  style={{ 
                    background: 'linear-gradient(135deg, #FFD700 0%, #FFA500 50%, #FFD700 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                  }}
                >
                  🎉 Anúncios 100% Gratuitos
                </motion.div>
                <motion.div
                  animate={{ opacity: [0.1, 0.3, 0.1] }}
                  transition={{ duration: 4, repeat: Infinity }}
                  className="absolute -inset-10 bg-gradient-to-r from-transparent via-[hsl(45,100%,50%,0.08)] to-transparent rounded-3xl blur-3xl -z-10"
                />
              </motion.div>

              {/* Premium feature pills */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.9, duration: 0.5 }}
                className="flex flex-wrap justify-center gap-4"
              >
                {features.map((f, i) => (
                  <motion.div
                    key={f.title}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 1 + i * 0.1 }}
                    className="flex items-center gap-3 px-5 py-3 rounded-full bg-white/5 backdrop-blur-md border border-white/10 hover:border-[hsl(45,100%,50%,0.3)] transition-colors"
                  >
                    <f.icon className="h-5 w-5 text-[hsl(45,100%,50%)]" />
                    <div className="text-left">
                      <div className="text-sm font-semibold text-white">{f.title}</div>
                      <div className="text-xs text-white/50">{f.desc}</div>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            </div>
          </div>

          {/* Bottom fade */}
          <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-background to-transparent" />
        </section>

        {/* === DESTAQUES CAROUSEL === */}
        {listings && listings.length > 0 && (
          <section className="py-10 md:py-16">
            <div className="container">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
              >
                <div className="flex items-center gap-3 mb-8">
                  <div className="p-2 rounded-xl bg-primary/10">
                    <Sparkles className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <h2 className="text-3xl md:text-4xl font-display font-bold">Destaques</h2>
                    <p className="text-muted-foreground text-sm">Os anúncios mais recentes da comunidade</p>
                  </div>
                </div>
                <HeroCarousel listings={listings} />
              </motion.div>
            </div>
          </section>
        )}

        {/* === O QUE OFERECEMOS === */}
        <section className="py-10 md:py-16 bg-muted/50">
          <div className="container">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-12"
            >
              <motion.h2
                initial={{ opacity: 0, rotateX: 30 }}
                whileInView={{ opacity: 1, rotateX: 0 }}
                viewport={{ once: true }}
                className="text-3xl md:text-5xl font-display font-black mb-4"
                style={{ textShadow: '0 4px 8px rgba(0,0,0,0.08)' }}
              >
                Tudo em um só lugar
              </motion.h2>
              <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
                Compre, venda, contrate e encontre oportunidades na maior plataforma da comunidade
              </p>
            </motion.div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
              {categories.map((cat, i) => (
                <Link key={cat.title} to={cat.href}>
                  <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.1 }}
                    className="group relative overflow-hidden rounded-2xl bg-card border shadow-md hover:shadow-xl hover:-translate-y-1 transition-all h-full"
                  >
                    {/* Gradient header */}
                    <div className={`bg-gradient-to-br ${cat.gradient} p-6 text-white`}>
                      <cat.icon className="h-10 w-10 mb-3 drop-shadow-lg" />
                      <h3 className="text-xl font-display font-bold">{cat.title}</h3>
                    </div>
                    <div className="p-5">
                      <p className="text-muted-foreground text-sm mb-4">{cat.desc}</p>
                      <span className="inline-flex items-center gap-2 text-primary font-semibold text-sm group-hover:gap-3 transition-all">
                        Explorar
                        <ArrowRight className="h-4 w-4" />
                      </span>
                    </div>
                  </motion.div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* === i-tudo AUTO BANNER === */}
        <section className="py-10 md:py-16">
          <div className="container">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <Link to="/auto">
                <div className="relative rounded-3xl overflow-hidden group cursor-pointer shadow-xl hover:shadow-2xl transition-shadow">
                  <img
                    src={itudoAutoBanner}
                    alt="i-tudo AUTO — Compre e venda veículos"
                    className="w-full h-48 md:h-72 object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-[hsl(120,100%,10%)/0.9] via-[hsl(120,100%,10%)/0.6] to-transparent flex items-center">
                    <div className="p-8 md:p-12 max-w-lg">
                      <div className="flex items-center gap-3 mb-3">
                        <img src={securityBadge} alt="" className="h-12 w-12" />
                        <span className="text-[hsl(51,100%,50%)] font-bold text-sm uppercase tracking-wider">Veículos Autenticados</span>
                      </div>
                      <h3
                        className="text-3xl md:text-5xl font-display font-black text-white mb-2"
                        style={{ textShadow: '0 4px 12px rgba(0,0,0,0.5)' }}
                      >
                        i-tudo AUTO
                      </h3>
                      <p className="text-white/80 md:text-lg mb-4">
                        A plataforma mais segura para comprar e vender veículos com verificação cautelar por IA
                      </p>
                      <span className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[hsl(51,100%,50%)] text-[hsl(120,100%,12%)] font-bold group-hover:bg-[hsl(51,100%,55%)] transition-colors">
                        Ver veículos
                        <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            </motion.div>
          </div>
        </section>

        {/* === SOBRE A PLATAFORMA === */}
        <section className="py-16 md:py-24 bg-gradient-to-br from-[hsl(0,0%,5%)] via-[hsl(0,0%,8%)] to-[hsl(220,20%,12%)] text-white relative overflow-hidden">
          {/* Subtle glow */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[hsl(45,100%,50%)] rounded-full blur-[200px] opacity-[0.04]" />
          
          <div className="container relative">
            <div className="max-w-4xl mx-auto text-center">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
              >
                <img 
                  src={itudoLogo} 
                  alt="i-tudo" 
                  className="h-28 w-28 md:h-36 md:w-36 mx-auto mb-8 object-contain rounded-2xl" 
                  style={{ 
                    mixBlendMode: 'lighten',
                    filter: 'drop-shadow(0 0 2px rgba(255,255,255,0.8)) drop-shadow(0 0 20px rgba(220,38,38,0.3))'
                  }}
                />
                <h2
                  className="text-4xl md:text-6xl font-display font-black mb-6"
                  style={{ 
                    background: 'linear-gradient(180deg, #FFFFFF 0%, #C0C0C0 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                  }}
                >
                  O que é o i-tudo?
                </h2>
                <p className="text-lg md:text-xl text-white/70 leading-relaxed mb-10 max-w-3xl mx-auto">
                  O <strong className="text-[hsl(45,100%,50%)]">i-tudo</strong> é a plataforma premium da comunidade onde você encontra tudo o que precisa em um só lugar. 
                  Compre e venda produtos, contrate serviços, encontre vagas de emprego e conecte-se com profissionais — tudo <strong className="text-[hsl(45,100%,50%)]">100% gratuito</strong> e seguro.
                </p>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
                  {[
                    { icon: Star, label: 'Anúncios gratuitos', value: '100%' },
                    { icon: ShieldCheck, label: 'Veículos autenticados', value: 'IA' },
                    { icon: Users, label: 'Comunidade ativa', value: '1000+' },
                    { icon: Zap, label: 'Verificação instantânea', value: '< 30s' },
                  ].map((stat) => (
                    <motion.div
                      key={stat.label}
                      initial={{ opacity: 0, scale: 0.8 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      viewport={{ once: true }}
                      className="p-5 rounded-2xl bg-white/5 border border-white/10 hover:border-[hsl(45,100%,50%,0.3)] transition-colors"
                    >
                      <stat.icon className="h-7 w-7 text-[hsl(45,100%,50%)] mx-auto mb-3" />
                      <div className="text-3xl md:text-4xl font-display font-black text-white">{stat.value}</div>
                      <div className="text-xs text-white/50 mt-1">{stat.label}</div>
                    </motion.div>
                  ))}
                </div>

                <Link
                  to="/marketplace"
                  className="inline-flex items-center gap-2 px-10 py-4 rounded-full bg-gradient-to-r from-[hsl(45,100%,50%)] to-[hsl(35,100%,50%)] text-black font-bold text-lg hover:shadow-[0_0_40px_rgba(255,215,0,0.4)] transition-shadow"
                >
                  Começar a explorar
                  <ArrowRight className="h-5 w-5" />
                </Link>
              </motion.div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-[hsl(0,0%,4%)] text-white py-10 border-t border-white/5">
        <div className="container">
          <div className="flex flex-col items-center gap-4">
            <img src={itudoLogo} alt="i-tudo" className="h-16 w-16 rounded-xl" style={{ mixBlendMode: 'lighten', filter: 'drop-shadow(0 0 2px rgba(255,255,255,0.8))' }} />
            <p className="flex items-center gap-2 text-sm font-medium text-white/60">
              Feito com <Heart className="h-4 w-4 text-[hsl(45,100%,50%)] fill-[hsl(45,100%,50%)]" /> no Brasil
            </p>
            <p className="text-xs text-white/30">&copy; {new Date().getFullYear()} i-tudo. Todos os direitos reservados.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
