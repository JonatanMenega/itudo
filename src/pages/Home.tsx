import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { HeroCarousel } from '@/components/HeroCarousel';
import { ShareAppButton } from '@/components/ShareAppButton';
import { useListings } from '@/hooks/useListings';
import itudoLogo from '@/assets/itudo-logo-new.png';
import itudoAutoBanner from '@/assets/itudo-auto-banner.jpg';
import { 
  ShoppingCart, 
  Wrench, 
  Briefcase, 
  MessageCircle,
  ArrowRight,
  Heart,
  Sparkles
} from 'lucide-react';

const cards = [
  {
    icon: ShoppingCart,
    emoji: '🛒',
    title: 'Produtos à venda',
    desc: 'Encontre as melhores ofertas!',
    href: '/marketplace',
  },
  {
    icon: Wrench,
    emoji: '🛠️',
    title: 'Serviços e profissionais',
    desc: 'Profissionais qualificados!',
    href: '/marketplace',
  },
  {
    icon: Briefcase,
    emoji: '💼',
    title: 'Vagas e oportunidades',
    desc: 'Sua próxima oportunidade!',
    href: '/vagas',
  },
  {
    icon: MessageCircle,
    emoji: '📲',
    title: 'Grupos WhatsApp/Telegram',
    desc: 'Conecte-se com a comunidade!',
    href: 'https://chat.whatsapp.com/F88MqOZKJcQDxTKj4d6ee0',
    external: true,
  },
];

export default function Home() {
  const { data: listings } = useListings({});

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      
      <main className="flex-1">
        {/* Hero */}
        <section className="bg-[hsl(120,100%,20%)] text-white py-10 md:py-16 overflow-hidden">
          <div className="container">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="text-center max-w-3xl mx-auto mb-8"
            >
              <img 
                src={itudoLogo} 
                alt="i-tudo" 
                className="h-20 w-20 mx-auto mb-4 rounded-2xl shadow-2xl"
              />
              <h1 className="text-4xl md:text-6xl font-display font-bold mb-2">
                i-tudo
              </h1>
              <p className="text-lg text-[hsl(51,100%,50%)] font-medium mb-6">
                Aqui você encontra tudo o que precisa
              </p>

              {/* 3D Cinematic "Todos os anúncios são gratuitos!" */}
              <motion.div
                initial={{ opacity: 0, scale: 0.7, rotateX: 40 }}
                animate={{ opacity: 1, scale: 1, rotateX: 0 }}
                transition={{ delay: 0.4, duration: 0.8, type: 'spring', stiffness: 80 }}
                className="relative"
                style={{ perspective: '800px' }}
              >
                <div className="relative inline-block">
                  <motion.h2
                    animate={{ 
                      textShadow: [
                        '0 0 20px rgba(255,215,0,0.6), 0 4px 8px rgba(0,0,0,0.4), 0 8px 16px rgba(0,0,0,0.2)',
                        '0 0 40px rgba(255,215,0,0.8), 0 4px 8px rgba(0,0,0,0.4), 0 8px 16px rgba(0,0,0,0.2)',
                        '0 0 20px rgba(255,215,0,0.6), 0 4px 8px rgba(0,0,0,0.4), 0 8px 16px rgba(0,0,0,0.2)',
                      ]
                    }}
                    transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                    className="text-3xl md:text-5xl lg:text-6xl font-display font-black uppercase tracking-tight"
                    style={{
                      color: 'hsl(51,100%,50%)',
                      WebkitTextStroke: '1px rgba(0,0,0,0.2)',
                    }}
                  >
                    🎉 Todos os anúncios
                    <br />
                    são GRATUITOS!
                  </motion.h2>
                  <motion.div
                    animate={{ opacity: [0.3, 0.7, 0.3] }}
                    transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                    className="absolute -inset-4 bg-gradient-to-r from-transparent via-[hsl(51,100%,50%,0.15)] to-transparent rounded-2xl blur-xl -z-10"
                  />
                </div>
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* Featured Carousel */}
        {listings && listings.length > 0 && (
          <section className="py-8 md:py-12">
            <div className="container">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <div className="flex items-center gap-2 mb-6">
                  <Sparkles className="h-5 w-5 text-primary" />
                  <h2 className="text-2xl font-display font-bold">Destaques</h2>
                </div>
                <HeroCarousel listings={listings} />
              </motion.div>
            </div>
          </section>
        )}

        {/* I-TUDO AUTO Banner */}
        <section className="py-8 md:py-12">
          <div className="container max-w-3xl">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 }}
            >
              <Link to="/auto">
                <div className="relative rounded-2xl overflow-hidden group cursor-pointer shadow-lg hover:shadow-xl transition-shadow">
                  <img
                    src={itudoAutoBanner}
                    alt="i-tudo AUTO — Compre e venda veículos"
                    className="w-full h-40 md:h-56 object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-foreground/70 to-transparent flex items-center">
                    <div className="p-6 md:p-8">
                      <span className="text-3xl md:text-4xl font-display font-bold text-white drop-shadow-lg">
                        🚗 i-tudo AUTO
                      </span>
                      <p className="text-white/90 text-sm md:text-base mt-1 max-w-xs">
                        Compre e venda carros e motos com facilidade
                      </p>
                      <span className="inline-flex items-center gap-2 mt-3 px-4 py-2 rounded-xl bg-primary text-primary-foreground font-semibold text-sm group-hover:bg-primary/90 transition-colors">
                        Ver veículos
                        <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            </motion.div>
          </div>
        </section>

        {/* Cards */}
        <section className="py-8 md:py-12">
          <div className="container">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 max-w-3xl mx-auto">
              {cards.map((card, i) => {
                const content = (
                  <motion.div
                    key={card.title}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 + i * 0.1 }}
                    className="group cursor-pointer rounded-2xl border-2 border-[hsl(120,100%,20%)/0.15] bg-card p-6 md:p-8 shadow-md hover:shadow-xl hover:-translate-y-1 transition-all"
                  >
                    <span className="text-5xl mb-4 block">{card.emoji}</span>
                    <h2 className="text-xl md:text-2xl font-display font-bold mb-2 text-foreground">
                      {card.title}
                    </h2>
                    <p className="text-muted-foreground mb-5">{card.desc}</p>
                    <span className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[hsl(120,100%,20%)] text-white font-semibold text-sm group-hover:bg-[hsl(120,100%,25%)] transition-colors">
                      Entrar
                      <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                    </span>
                  </motion.div>
                );

                if (card.external) {
                  return (
                    <a key={card.title} href={card.href} target="_blank" rel="noopener noreferrer">
                      {content}
                    </a>
                  );
                }
                return (
                  <Link key={card.title} to={card.href}>
                    {content}
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-[hsl(120,100%,20%)] text-white py-6">
        <div className="container text-center">
          <p className="flex items-center justify-center gap-2 text-sm font-medium">
            Feito com <Heart className="h-4 w-4 text-[hsl(51,100%,50%)] fill-[hsl(51,100%,50%)]" /> no Brasil
          </p>
        </div>
      </footer>
    </div>
  );
}
