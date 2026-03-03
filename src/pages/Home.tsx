import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { ShareAppButton } from '@/components/ShareAppButton';
import itudoLogo from '@/assets/itudo-logo.png';
import { 
  ShoppingCart, 
  Wrench, 
  Briefcase, 
  MessageCircle,
  ArrowRight,
  Heart
} from 'lucide-react';

const cards = [
  {
    icon: ShoppingCart,
    emoji: '🛒',
    title: 'Produtos à venda',
    desc: 'Clique pra ver anúncios!',
    href: '/marketplace',
  },
  {
    icon: Wrench,
    emoji: '🛠️',
    title: 'Serviços e profissionais',
    desc: 'Clique pra ver anúncios!',
    href: '/marketplace',
  },
  {
    icon: Briefcase,
    emoji: '💼',
    title: 'Vagas e oportunidades',
    desc: 'Clique pra ver anúncios!',
    href: '/vagas',
  },
  {
    icon: MessageCircle,
    emoji: '📲',
    title: 'Grupos WhatsApp/Telegram',
    desc: 'Clique pra ver anúncios!',
    href: 'https://chat.whatsapp.com/F88MqOZKJcQDxTKj4d6ee0',
    external: true,
  },
];

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      
      <main className="flex-1">
        {/* Hero */}
        <section className="bg-[hsl(120,100%,20%)] text-white py-12 md:py-20">
          <div className="container">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="text-center max-w-2xl mx-auto"
            >
              <img 
                src={itudoLogo} 
                alt="iTudo" 
                className="h-24 w-24 mx-auto mb-5 rounded-2xl shadow-2xl"
              />
              <h1 className="text-5xl md:text-7xl font-display font-bold mb-3">
                iTudo
              </h1>
              <p className="text-lg md:text-xl text-[hsl(51,100%,50%)] font-medium">
                Aqui você encontra tudo o que precisa
              </p>
            </motion.div>
          </div>
        </section>

        {/* Cards */}
        <section className="py-10 md:py-16">
          <div className="container">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 max-w-3xl mx-auto">
              {cards.map((card, i) => {
                const content = (
                  <motion.div
                    key={card.title}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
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

      {/* Custom Footer */}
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
