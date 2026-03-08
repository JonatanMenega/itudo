import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { HeroCarousel } from '@/components/HeroCarousel';
import { useListings } from '@/hooks/useListings';
import itudoLogo from '@/assets/itudo-logo-new.png';
import heroImage from '@/assets/hero-marketplace.jpg';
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
      <Header />
      
      <main className="flex-1">
        {/* === HERO PRINCIPAL === */}
        <section className="relative overflow-hidden bg-[hsl(120,100%,12%)] text-white">
          {/* Background image with overlay */}
          <div className="absolute inset-0">
            <img src={heroImage} alt="" className="w-full h-full object-cover opacity-20" />
            <div className="absolute inset-0 bg-gradient-to-b from-[hsl(120,100%,12%)/0.8] via-[hsl(120,100%,12%)/0.95] to-[hsl(120,100%,12%)]" />
          </div>

          {/* Animated grid pattern */}
          <div className="absolute inset-0 opacity-[0.03]"
            style={{ backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)', backgroundSize: '40px 40px' }}
          />

          <div className="container relative py-16 md:py-24 lg:py-32">
            <div className="text-center max-w-4xl mx-auto">
              {/* Logo */}
              <motion.div
                initial={{ opacity: 0, scale: 0.5, rotateY: 90 }}
                animate={{ opacity: 1, scale: 1, rotateY: 0 }}
                transition={{ duration: 0.8, type: 'spring' }}
                className="mb-6"
              >
                <img 
                  src={itudoLogo} 
                  alt="i-tudo" 
                  className="h-24 w-24 md:h-28 md:w-28 mx-auto rounded-3xl shadow-[0_0_60px_rgba(255,215,0,0.3)]"
                />
              </motion.div>

              {/* Main title - 3D Cinematic */}
              <motion.h1
                initial={{ opacity: 0, y: 40, rotateX: 30 }}
                animate={{ opacity: 1, y: 0, rotateX: 0 }}
                transition={{ delay: 0.2, duration: 0.8, type: 'spring', stiffness: 60 }}
                className="text-5xl md:text-7xl lg:text-8xl font-display font-black mb-4 tracking-tighter"
                style={{
                  textShadow: '0 4px 12px rgba(0,0,0,0.5), 0 0 40px rgba(255,215,0,0.15)',
                }}
              >
                i-tudo
              </motion.h1>

              {/* Subtitle */}
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4, duration: 0.6 }}
                className="text-xl md:text-2xl text-[hsl(51,100%,50%)] font-semibold mb-8"
              >
                Aqui você encontra tudo o que precisa
              </motion.p>

              {/* Cinematic FREE banner */}
              <motion.div
                initial={{ opacity: 0, scale: 0.6, rotateX: 45 }}
                animate={{ opacity: 1, scale: 1, rotateX: 0 }}
                transition={{ delay: 0.6, duration: 1, type: 'spring', stiffness: 70 }}
                className="mb-10"
                style={{ perspective: '1000px' }}
              >
                <motion.div
                  animate={{ 
                    textShadow: [
                      '0 0 30px rgba(255,215,0,0.5), 0 6px 12px rgba(0,0,0,0.4)',
                      '0 0 60px rgba(255,215,0,0.8), 0 6px 12px rgba(0,0,0,0.4)',
                      '0 0 30px rgba(255,215,0,0.5), 0 6px 12px rgba(0,0,0,0.4)',
                    ]
                  }}
                  transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
                  className="text-3xl md:text-5xl lg:text-6xl font-display font-black uppercase tracking-tight"
                  style={{ color: 'hsl(51,100%,50%)', WebkitTextStroke: '1px rgba(0,0,0,0.15)' }}
                >
                  🎉 Todos os anúncios
                  <br />
                  são GRATUITOS!
                </motion.div>
                <motion.div
                  animate={{ opacity: [0.2, 0.5, 0.2] }}
                  transition={{ duration: 3, repeat: Infinity }}
                  className="absolute -inset-8 bg-gradient-to-r from-transparent via-[hsl(51,100%,50%,0.1)] to-transparent rounded-3xl blur-2xl -z-10"
                />
              </motion.div>

              {/* Feature pills */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.9, duration: 0.5 }}
                className="flex flex-wrap justify-center gap-3"
              >
                {features.map((f, i) => (
                  <motion.div
                    key={f.title}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 1 + i * 0.1 }}
                    className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-sm border border-white/10 text-sm font-medium"
                  >
                    <f.icon className="h-4 w-4 text-[hsl(51,100%,50%)]" />
                    {f.title}
                  </motion.div>
                ))}
              </motion.div>
            </div>
          </div>

          {/* Bottom wave */}
          <div className="absolute bottom-0 left-0 right-0">
            <svg viewBox="0 0 1440 60" fill="none" className="w-full">
              <path d="M0,60 L0,20 Q360,0 720,20 Q1080,40 1440,20 L1440,60 Z" fill="hsl(210, 20%, 98%)" />
            </svg>
          </div>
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
        <section className="py-10 md:py-16 bg-[hsl(120,100%,12%)] text-white">
          <div className="container">
            <div className="max-w-4xl mx-auto text-center">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
              >
                <img src={itudoLogo} alt="i-tudo" className="h-16 w-16 mx-auto mb-6 rounded-2xl shadow-lg" />
                <h2
                  className="text-3xl md:text-5xl font-display font-black mb-6"
                  style={{ textShadow: '0 4px 12px rgba(0,0,0,0.3)' }}
                >
                  O que é o i-tudo?
                </h2>
                <p className="text-lg md:text-xl text-white/80 leading-relaxed mb-8 max-w-3xl mx-auto">
                  O <strong className="text-[hsl(51,100%,50%)]">i-tudo</strong> é a plataforma da comunidade onde você encontra tudo o que precisa em um só lugar. 
                  Compre e venda produtos, contrate serviços, encontre vagas de emprego e conecte-se com profissionais qualificados — tudo de forma <strong className="text-[hsl(51,100%,50%)]">100% gratuita</strong> e segura.
                </p>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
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
                      className="p-4 rounded-2xl bg-white/5 border border-white/10"
                    >
                      <stat.icon className="h-6 w-6 text-[hsl(51,100%,50%)] mx-auto mb-2" />
                      <div className="text-2xl md:text-3xl font-display font-black text-[hsl(51,100%,50%)]">{stat.value}</div>
                      <div className="text-xs text-white/60 mt-1">{stat.label}</div>
                    </motion.div>
                  ))}
                </div>

                <Link
                  to="/marketplace"
                  className="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-[hsl(51,100%,50%)] text-[hsl(120,100%,12%)] font-bold text-lg hover:bg-[hsl(51,100%,55%)] transition-colors shadow-lg"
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
      <footer className="bg-[hsl(120,100%,8%)] text-white py-8">
        <div className="container">
          <div className="flex flex-col items-center gap-4">
            <img src={itudoLogo} alt="i-tudo" className="h-10 w-10 rounded-xl" />
            <p className="flex items-center gap-2 text-sm font-medium text-white/80">
              Feito com <Heart className="h-4 w-4 text-[hsl(51,100%,50%)] fill-[hsl(51,100%,50%)]" /> no Brasil
            </p>
            <p className="text-xs text-white/40">&copy; {new Date().getFullYear()} i-tudo. Todos os direitos reservados.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
