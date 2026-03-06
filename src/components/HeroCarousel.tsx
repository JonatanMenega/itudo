import { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight, MapPin, Eye } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type { Listing } from '@/types/marketplace';

interface HeroCarouselProps {
  listings: Listing[];
}

export function HeroCarousel({ listings }: HeroCarouselProps) {
  const [current, setCurrent] = useState(0);
  const navigate = useNavigate();
  const items = listings.slice(0, 8);

  const next = useCallback(() => {
    setCurrent(prev => (prev + 1) % items.length);
  }, [items.length]);

  const prev = useCallback(() => {
    setCurrent(prev => (prev - 1 + items.length) % items.length);
  }, [items.length]);

  useEffect(() => {
    if (items.length <= 1) return;
    const interval = setInterval(next, 5000);
    return () => clearInterval(interval);
  }, [next, items.length]);

  if (items.length === 0) return null;

  const listing = items[current];
  const primaryImage = listing?.images?.find(img => img.is_primary) || listing?.images?.[0];

  const formatPrice = (price?: number) => {
    if (!price) return null;
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(price);
  };

  return (
    <div className="relative w-full h-[400px] md:h-[500px] overflow-hidden rounded-2xl bg-muted">
      <AnimatePresence mode="wait">
        <motion.div
          key={current}
          initial={{ opacity: 0, scale: 1.05 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ duration: 0.6, ease: 'easeInOut' }}
          className="absolute inset-0 cursor-pointer"
          onClick={() => navigate(`/anuncio/${listing.id}`)}
        >
          {primaryImage ? (
            <img
              src={primaryImage.url}
              alt={listing.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
              <span className="text-6xl">🛒</span>
            </div>
          )}
          
          {/* Gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
          
          {/* Content */}
          <div className="absolute bottom-0 left-0 right-0 p-6 md:p-10">
            <motion.div
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2, duration: 0.5 }}
            >
              <div className="flex gap-2 mb-3">
                <Badge className="bg-primary text-primary-foreground">
                  {listing.type === 'produto' ? 'Produto' : 'Serviço'}
                </Badge>
                {listing.category && (
                  <Badge variant="outline" className="border-white/40 text-white">
                    {listing.category.name}
                  </Badge>
                )}
              </div>
              
              <h2 className="text-2xl md:text-4xl font-display font-bold text-white mb-2 line-clamp-2">
                {listing.title}
              </h2>
              
              <p className="text-white/70 text-sm md:text-base line-clamp-2 max-w-2xl mb-4">
                {listing.description}
              </p>
              
              <div className="flex items-center gap-4 flex-wrap">
                {listing.price && (
                  <span className="text-2xl md:text-3xl font-bold text-accent">
                    {formatPrice(listing.price)}
                  </span>
                )}
                {(listing.city || listing.region) && (
                  <span className="flex items-center gap-1 text-white/60 text-sm">
                    <MapPin className="h-4 w-4" />
                    {[listing.city, listing.region].filter(Boolean).join(', ')}
                  </span>
                )}
              </div>
            </motion.div>
          </div>
        </motion.div>
      </AnimatePresence>
      
      {/* Navigation arrows */}
      {items.length > 1 && (
        <>
          <button
            onClick={(e) => { e.stopPropagation(); prev(); }}
            className="absolute left-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/40 text-white hover:bg-black/60 transition-colors backdrop-blur-sm"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); next(); }}
            className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/40 text-white hover:bg-black/60 transition-colors backdrop-blur-sm"
          >
            <ChevronRight className="h-6 w-6" />
          </button>
          
          {/* Dots */}
          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-2">
            {items.map((_, i) => (
              <button
                key={i}
                onClick={(e) => { e.stopPropagation(); setCurrent(i); }}
                className={`w-2.5 h-2.5 rounded-full transition-all ${
                  i === current ? 'bg-white w-6' : 'bg-white/40'
                }`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
