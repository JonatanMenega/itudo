import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Header } from '@/components/layout/Header';
import { HeroCarousel } from '@/components/HeroCarousel';
import { useListings } from '@/hooks/useListings';
import { SEOHead } from '@/components/SEO';
import itudoLogo from '@/assets/itudo-logo.png';
import carMockup1 from '@/assets/car-mockup-1.jpg';
import carMockup2 from '@/assets/car-mockup-2.jpg';
import carMockup3 from '@/assets/car-mockup-3.jpg';
import { 
  ShoppingCart, 
  Wrench, 
  Briefcase, 
  Car,
  ArrowRight,
  ShieldCheck,
  Zap,
  Users,
  Star,
  Lock,
  Eye,
  FileCheck,
  Sparkles,
} from 'lucide-react';

const testimonials = [
  {
    name: 'Carlos Mendes',
    text: 'Vendi meu carro em 3 dias! A cautelar automática passou confiança pro comprador. Recomendo demais.',
    avatar: '👨‍💼',
  },
  {
    name: 'Ana Paula Silva',
    text: 'Comprei um carro no i-tudo e me senti super segura. A placa já vem tapada e a cautelar veio limpa. Top!',
    avatar: '👩‍🦰',
  },
  {
    name: 'Rodrigo Ferreira',
    text: 'Melhor plataforma que já usei. Em menos de 1 minuto meu anúncio já tava no ar, com tudo verificado.',
    avatar: '👨‍🔧',
  },
];

const stats = [
  { value: '+1.200', label: 'Carros verificados' },
  { value: 'R$ 14 mil', label: 'Em vendas realizadas' },
  { value: '98%', label: 'Anúncios com cautelar' },
];

export default function Home() {
  const { data: listings } = useListings({});

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: '#0A0A0A', color: '#FFFFFF' }}>
      <SEOHead
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          name: 'i-tudo',
          url: 'https://itudo.lovable.app',
          description: 'Compre e venda carros com segurança total e IA. Cautelar automática, placa tapada por IA, 100% gratuito.',
          potentialAction: {
            '@type': 'SearchAction',
            target: 'https://itudo.lovable.app/marketplace?q={search_term_string}',
            'query-input': 'required name=search_term_string',
          },
        }}
      />
      <Header />
      
      <main className="flex-1">
        {/* ═══════ HERO SECTION ═══════ */}
        <section className="relative overflow-hidden" style={{ background: 'linear-gradient(180deg, #0A0A0A 0%, #0D1117 50%, #0A0A0A 100%)' }}>
          {/* Glow */}
          <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[600px] h-[400px] rounded-full blur-[150px] opacity-20" style={{ backgroundColor: '#00D4FF' }} />

          <div className="container relative py-20 md:py-32 lg:py-40">
            <div className="text-center max-w-4xl mx-auto">
              {/* Logo */}
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.6 }}
                className="mb-8"
              >
                <img 
                  src={itudoLogo} 
                  alt="i-tudo" 
                  className="h-24 w-24 md:h-32 md:w-32 mx-auto rounded-2xl"
                  style={{ filter: 'drop-shadow(0 0 30px rgba(0,212,255,0.3))' }}
                />
              </motion.div>

              {/* Title */}
              <motion.h1
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.7 }}
                className="text-4xl md:text-6xl lg:text-7xl font-display font-black mb-6 leading-tight tracking-tight"
              >
                Compre e venda carros com{' '}
                <span style={{ color: '#00D4FF' }}>segurança total</span> e{' '}
                <span style={{ color: '#00D4FF' }}>IA</span>
              </motion.h1>

              {/* Subtitle */}
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4, duration: 0.6 }}
                className="text-lg md:text-xl text-white/60 mb-10 max-w-2xl mx-auto leading-relaxed"
              >
                Cautelar automática por IA + placa tapada automaticamente em segundos.
                <br />
                <span className="text-white/40">100% gratuito • Sem complicação • Totalmente seguro</span>
              </motion.p>

              {/* CTA Buttons */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6, duration: 0.5 }}
                className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12"
              >
                <Link
                  to="/novo-veiculo"
                  className="px-8 py-4 rounded-xl font-bold text-lg transition-all hover:scale-105 hover:shadow-[0_0_40px_rgba(0,212,255,0.4)]"
                  style={{ backgroundColor: '#00D4FF', color: '#0A0A0A' }}
                >
                  Anunciar meu carro agora
                </Link>
                <Link
                  to="/auto"
                  className="px-8 py-4 rounded-xl font-bold text-lg border border-white/20 hover:border-white/40 transition-all hover:bg-white/5"
                >
                  Ver carros verificados por IA
                </Link>
              </motion.div>

              {/* Badges */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.8 }}
                className="flex flex-wrap justify-center gap-4 md:gap-6"
              >
                {[
                  { icon: ShieldCheck, text: 'Placa tapada por IA' },
                  { icon: Zap, text: 'Cautelar completa em 30 segundos' },
                  { icon: Car, text: '+1.200 veículos já verificados' },
                ].map((badge) => (
                  <div key={badge.text} className="flex items-center gap-2 px-4 py-2 rounded-full border border-white/10 bg-white/5 text-sm text-white/70">
                    <badge.icon className="h-4 w-4" style={{ color: '#00D4FF' }} />
                    <span>✅ {badge.text}</span>
                  </div>
                ))}
              </motion.div>
            </div>
          </div>
        </section>

        {/* ═══════ DESTAQUES CAROUSEL ═══════ */}
        {listings && listings.length > 0 && (
          <section className="py-12 md:py-16" style={{ backgroundColor: '#0D1117' }}>
            <div className="container">
              <div className="flex items-center gap-3 mb-8">
                <div className="p-2 rounded-xl" style={{ backgroundColor: 'rgba(0,212,255,0.1)' }}>
                  <Sparkles className="h-6 w-6" style={{ color: '#00D4FF' }} />
                </div>
                <div>
                  <h2 className="text-2xl md:text-3xl font-display font-bold">Destaques</h2>
                  <p className="text-white/40 text-sm">Os anúncios mais recentes da comunidade</p>
                </div>
              </div>
              <HeroCarousel listings={listings} />
            </div>
          </section>
        )}

        {/* ═══════ TUDO EM UM SÓ LUGAR ═══════ */}
        <section className="py-16 md:py-24" style={{ backgroundColor: '#0A0A0A' }}>
          <div className="container">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-14"
            >
              <h2 className="text-3xl md:text-5xl font-display font-black mb-4">
                i-tudo: <span style={{ color: '#00D4FF' }}>Aqui você encontra tudo</span>
              </h2>
            </motion.div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
              {[
                {
                  icon: Car,
                  title: 'i-tudo AUTO',
                  desc: 'Veículos com cautelar IA e placa protegida',
                  href: '/auto',
                  accent: '#00D4FF',
                },
                {
                  icon: ShoppingCart,
                  title: 'Marketplace',
                  desc: 'Compra e venda de tudo — carros, motos, peças, serviços',
                  href: '/marketplace',
                  accent: '#00D4FF',
                },
                {
                  icon: Briefcase,
                  title: 'Vagas',
                  desc: 'Empregos e oportunidades',
                  href: '/vagas',
                  accent: '#00D4FF',
                },
                {
                  icon: Users,
                  title: 'Banco de Talentos',
                  desc: 'Encontre profissionais qualificados',
                  href: '/candidatos',
                  accent: '#00D4FF',
                },
              ].map((cat, i) => (
                <Link key={cat.title} to={cat.href}>
                  <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.1 }}
                    className="group relative overflow-hidden rounded-2xl border border-white/10 hover:border-white/20 p-6 transition-all hover:-translate-y-1 h-full"
                    style={{ backgroundColor: '#111318' }}
                  >
                    <cat.icon className="h-10 w-10 mb-4" style={{ color: cat.accent }} />
                    <h3 className="text-xl font-display font-bold mb-2">{cat.title}</h3>
                    <p className="text-white/50 text-sm mb-4">{cat.desc}</p>
                    <span className="inline-flex items-center gap-2 font-semibold text-sm group-hover:gap-3 transition-all" style={{ color: '#00D4FF' }}>
                      Explorar <ArrowRight className="h-4 w-4" />
                    </span>
                  </motion.div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* ═══════ i-tudo AUTO — DESTAQUE FORTE ═══════ */}
        <section className="py-16 md:py-28 relative overflow-hidden" style={{ background: 'linear-gradient(180deg, #0D1117 0%, #0A0A0A 100%)' }}>
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] rounded-full blur-[200px] opacity-10" style={{ backgroundColor: '#00D4FF' }} />
          
          <div className="container relative">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-14"
            >
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-white/10 bg-white/5 mb-6 text-sm" style={{ color: '#00D4FF' }}>
                <ShieldCheck className="h-4 w-4" /> O módulo mais importante
              </div>
              <h2 className="text-3xl md:text-6xl font-display font-black mb-4">
                i-tudo AUTO — <span style={{ color: '#00D4FF' }}>O carro mais seguro da internet</span>
              </h2>
              <p className="text-white/60 text-lg md:text-xl max-w-3xl mx-auto leading-relaxed">
                Nossa IA tapa automaticamente a placa do veículo e realiza cautelar completa em tempo real.
                Você anuncia com segurança e o comprador sabe que o carro é autêntico.
              </p>
            </motion.div>

            {/* Benefits */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-3xl mx-auto mb-14">
              {[
                { icon: Lock, text: 'Placa tapada por IA em 1 clique' },
                { icon: FileCheck, text: 'Cautelar automática (roubo, débitos, histórico)' },
                { icon: Zap, text: 'Anúncio publicado em menos de 1 minuto' },
                { icon: Eye, text: 'Proteção total para comprador e vendedor' },
              ].map((b, i) => (
                <motion.div
                  key={b.text}
                  initial={{ opacity: 0, x: i % 2 === 0 ? -20 : 20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="flex items-center gap-4 p-4 rounded-xl border border-white/10"
                  style={{ backgroundColor: '#111318' }}
                >
                  <div className="p-2.5 rounded-lg" style={{ backgroundColor: 'rgba(0,212,255,0.1)' }}>
                    <b.icon className="h-5 w-5" style={{ color: '#00D4FF' }} />
                  </div>
                  <span className="text-white/80 font-medium">{b.text}</span>
                </motion.div>
              ))}
            </div>

            {/* Car Mockups */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
              {[carMockup1, carMockup2, carMockup3].map((img, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.15 }}
                  className="relative rounded-2xl overflow-hidden border border-white/10 group"
                >
                  <img
                    src={img}
                    alt={`Veículo com placa protegida por IA - exemplo ${i + 1}`}
                    className="w-full h-48 md:h-56 object-cover group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                    width={800}
                    height={512}
                  />
                  <div className="absolute bottom-0 left-0 right-0 p-3 text-center text-xs font-bold" style={{ backgroundColor: 'rgba(0,212,255,0.9)', color: '#0A0A0A' }}>
                    🔒 PLACA PROTEGIDA POR IA
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* ═══════ PROVA SOCIAL ═══════ */}
        <section className="py-16 md:py-24" style={{ backgroundColor: '#0A0A0A' }}>
          <div className="container">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-14"
            >
              <h2 className="text-3xl md:text-5xl font-display font-black mb-4">
                O que o pessoal <span style={{ color: '#00D4FF' }}>está falando</span>
              </h2>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
              {testimonials.map((t, i) => (
                <motion.div
                  key={t.name}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="rounded-2xl border border-white/10 p-6"
                  style={{ backgroundColor: '#111318' }}
                >
                  <div className="flex items-center gap-3 mb-4">
                    <div className="text-3xl">{t.avatar}</div>
                    <div>
                      <p className="font-bold text-sm">{t.name}</p>
                      <div className="flex gap-0.5">
                        {[...Array(5)].map((_, j) => (
                          <Star key={j} className="h-3.5 w-3.5 fill-current" style={{ color: '#00D4FF' }} />
                        ))}
                      </div>
                    </div>
                  </div>
                  <p className="text-white/60 text-sm leading-relaxed">"{t.text}"</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* ═══════ NÚMEROS ═══════ */}
        <section className="py-16 md:py-20" style={{ backgroundColor: '#0D1117' }}>
          <div className="container">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto text-center">
              {stats.map((s, i) => (
                <motion.div
                  key={s.label}
                  initial={{ opacity: 0, scale: 0.8 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                >
                  <div className="text-4xl md:text-5xl font-display font-black mb-2" style={{ color: '#00D4FF' }}>{s.value}</div>
                  <div className="text-white/40 text-sm">{s.label}</div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* ═══════ CTA FINAL ═══════ */}
        <section className="py-20 md:py-28 relative overflow-hidden" style={{ backgroundColor: '#0A0A0A' }}>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-[500px] h-[500px] rounded-full blur-[200px] opacity-10" style={{ backgroundColor: '#00D4FF' }} />
          </div>
          <div className="container relative text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="text-3xl md:text-6xl font-display font-black mb-8">
                Pronto para anunciar <span style={{ color: '#00D4FF' }}>com segurança?</span>
              </h2>
              <Link
                to="/novo-veiculo"
                className="inline-flex items-center gap-3 px-10 py-5 rounded-xl font-bold text-xl transition-all hover:scale-105 hover:shadow-[0_0_60px_rgba(0,212,255,0.4)]"
                style={{ backgroundColor: '#00D4FF', color: '#0A0A0A' }}
              >
                Anunciar meu carro agora — É grátis
                <ArrowRight className="h-6 w-6" />
              </Link>
            </motion.div>
          </div>
        </section>
      </main>

      {/* ═══════ FOOTER ═══════ */}
      <footer className="border-t border-white/5 py-12" style={{ backgroundColor: '#050505' }}>
        <div className="container">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-10">
            {/* Brand */}
            <div className="col-span-2 md:col-span-1">
              <div className="flex items-center gap-2 mb-4">
                <img src={itudoLogo} alt="i-tudo" className="h-9 w-9 rounded-lg" />
                <span className="font-display font-bold text-lg">i-tudo</span>
              </div>
              <p className="text-white/30 text-sm">A plataforma mais segura para comprar e vender veículos com IA.</p>
            </div>

            {/* Plataforma */}
            <div>
              <h4 className="font-semibold text-sm mb-3 text-white/60">Plataforma</h4>
              <ul className="space-y-2 text-sm">
                <li><Link to="/" className="text-white/30 hover:text-white/70 transition-colors">Sobre</Link></li>
                <li><Link to="/auto" className="text-white/30 hover:text-white/70 transition-colors">Como funciona</Link></li>
                <li><Link to="/auto" className="text-white/30 hover:text-white/70 transition-colors">i-tudo AUTO</Link></li>
              </ul>
            </div>

            {/* Seções */}
            <div>
              <h4 className="font-semibold text-sm mb-3 text-white/60">Seções</h4>
              <ul className="space-y-2 text-sm">
                <li><Link to="/marketplace" className="text-white/30 hover:text-white/70 transition-colors">Marketplace</Link></li>
                <li><Link to="/vagas" className="text-white/30 hover:text-white/70 transition-colors">Vagas</Link></li>
                <li><Link to="/candidatos" className="text-white/30 hover:text-white/70 transition-colors">Banco de Talentos</Link></li>
              </ul>
            </div>

            {/* Legal */}
            <div>
              <h4 className="font-semibold text-sm mb-3 text-white/60">Legal</h4>
              <ul className="space-y-2 text-sm">
                <li><span className="text-white/30">Termos de Uso</span></li>
                <li><span className="text-white/30">Privacidade</span></li>
                <li><span className="text-white/30">Contato</span></li>
              </ul>
            </div>
          </div>

          <div className="border-t border-white/5 pt-6 text-center">
            <p className="text-white/20 text-xs">i-tudo © {new Date().getFullYear()} — Todos os direitos reservados</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
