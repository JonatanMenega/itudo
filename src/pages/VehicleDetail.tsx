import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { SEOHead as SEO } from '@/components/SEO';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useVehicle } from '@/hooks/useVehicles';
import { useAuth } from '@/hooks/useAuth';
import { useRevealContact } from '@/hooks/useRevealContact';
import { ShareButtons } from '@/components/ShareButtons';
import {
  Car, Calendar, Gauge, Fuel, MapPin, Eye, ArrowLeft,
  MessageCircle, Loader2, Settings, Palette, Cog, ChevronLeft, ChevronRight, ShieldCheck,
} from 'lucide-react';

export default function VehicleDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: vehicle, isLoading } = useVehicle(id || '');
  const { openWhatsApp, isRevealing } = useRevealContact();
  const [currentImage, setCurrentImage] = useState(0);

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Header />
        <main className="flex-1 container py-8">
          <Skeleton className="h-96 rounded-xl mb-6" />
          <Skeleton className="h-8 w-64 mb-4" />
          <Skeleton className="h-4 w-full mb-2" />
          <Skeleton className="h-4 w-3/4" />
        </main>
        <Footer />
      </div>
    );
  }

  if (!vehicle) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <Car className="h-16 w-16 text-muted-foreground/30 mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">Veículo não encontrado</h2>
            <Button onClick={() => navigate('/auto')} variant="outline">Voltar</Button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const allImages = vehicle.images || [];
  const shareUrl = `${window.location.origin}/veiculo/${vehicle.id}`;
  const shareText = `${vehicle.brand} ${vehicle.model} ${vehicle.year}${vehicle.price ? ` - R$ ${vehicle.price.toLocaleString('pt-BR')}` : ''}`;

  const nextImage = () => setCurrentImage(prev => (prev + 1) % allImages.length);
  const prevImage = () => setCurrentImage(prev => (prev - 1 + allImages.length) % allImages.length);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <SEO
        title={`${vehicle.brand} ${vehicle.model} ${vehicle.year} | i-tudo AUTO`}
        description={`${vehicle.brand} ${vehicle.model} ${vehicle.year}${vehicle.version ? ` ${vehicle.version}` : ''}${vehicle.price ? ` por R$ ${vehicle.price.toLocaleString('pt-BR')}` : ''}`}
      />
      <Header />

      <main className="flex-1">
        <div className="container py-6 max-w-5xl">
          <Button variant="ghost" onClick={() => navigate('/auto')} className="mb-4 gap-2">
            <ArrowLeft className="h-4 w-4" /> Voltar
          </Button>

          <div className="grid md:grid-cols-5 gap-6">
            {/* Carousel */}
            <div className="md:col-span-3">
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                {allImages.length > 0 ? (
                  <div className="relative overflow-hidden rounded-xl bg-muted">
                    <AnimatePresence mode="wait">
                      <motion.img
                        key={currentImage}
                        src={allImages[currentImage].url}
                        alt={`${vehicle.brand} ${vehicle.model} - Foto ${currentImage + 1}`}
                        className="w-full h-72 md:h-96 object-cover"
                        initial={{ opacity: 0, x: 40 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -40 }}
                        transition={{ duration: 0.3 }}
                      />
                    </AnimatePresence>

                    {allImages.length > 1 && (
                      <>
                        <button
                          onClick={prevImage}
                          className="absolute left-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/50 text-white hover:bg-black/70 transition-colors backdrop-blur-sm"
                        >
                          <ChevronLeft className="h-5 w-5" />
                        </button>
                        <button
                          onClick={nextImage}
                          className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/50 text-white hover:bg-black/70 transition-colors backdrop-blur-sm"
                        >
                          <ChevronRight className="h-5 w-5" />
                        </button>

                        {/* Counter */}
                        <div className="absolute top-3 right-3 bg-black/60 text-white text-xs px-3 py-1 rounded-full backdrop-blur-sm">
                          {currentImage + 1} / {allImages.length}
                        </div>

                        {/* Dots */}
                        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                          {allImages.map((_, i) => (
                            <button
                              key={i}
                              onClick={() => setCurrentImage(i)}
                              className={`h-2 rounded-full transition-all ${
                                i === currentImage ? 'bg-white w-5' : 'bg-white/50 w-2'
                              }`}
                            />
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                ) : (
                  <div className="w-full h-72 md:h-96 bg-muted rounded-xl flex items-center justify-center">
                    <Car className="h-24 w-24 text-muted-foreground/20" />
                  </div>
                )}

                {/* Thumbnails */}
                {allImages.length > 1 && (
                  <div className="flex gap-2 mt-3 overflow-x-auto pb-2">
                    {allImages.map((img, i) => (
                      <button
                        key={img.id}
                        onClick={() => setCurrentImage(i)}
                        className={`h-16 w-24 rounded-lg overflow-hidden flex-shrink-0 border-2 transition-all ${
                          i === currentImage ? 'border-primary ring-1 ring-primary' : 'border-transparent opacity-70 hover:opacity-100'
                        }`}
                      >
                        <img src={img.url} alt="" className="h-full w-full object-cover" />
                      </button>
                    ))}
                  </div>
                )}
              </motion.div>
            </div>

            {/* Info */}
            <div className="md:col-span-2 space-y-4">
              <div>
                <h1 className="text-2xl md:text-3xl font-display font-bold">
                  {vehicle.brand} {vehicle.model}
                </h1>
                {vehicle.version && (
                  <p className="text-muted-foreground">{vehicle.version}</p>
                )}
              </div>

              {vehicle.price && (
                <p className="text-3xl font-bold text-primary">
                  R$ {vehicle.price.toLocaleString('pt-BR')}
                </p>
              )}

              <div className="flex flex-wrap gap-2">
                <Badge variant="outline" className="gap-1">
                  <Calendar className="h-3 w-3" /> {vehicle.year}
                </Badge>
                {vehicle.mileage != null && (
                  <Badge variant="outline" className="gap-1">
                    <Gauge className="h-3 w-3" /> {vehicle.mileage.toLocaleString('pt-BR')} km
                  </Badge>
                )}
                {vehicle.fuel_type && (
                  <Badge variant="outline" className="gap-1">
                    <Fuel className="h-3 w-3" /> {vehicle.fuel_type}
                  </Badge>
                )}
                {vehicle.transmission && (
                  <Badge variant="outline" className="gap-1">
                    <Settings className="h-3 w-3" /> {vehicle.transmission}
                  </Badge>
                )}
                {vehicle.color && (
                  <Badge variant="outline" className="gap-1">
                    <Palette className="h-3 w-3" /> {vehicle.color}
                  </Badge>
                )}
                {vehicle.body_type && (
                  <Badge variant="outline" className="gap-1">
                    <Cog className="h-3 w-3" /> {vehicle.body_type}
                  </Badge>
                )}
              </div>

              {/* Cautelar Seal */}
              {vehicle.cautelar_verified && (
                <div className="flex items-center gap-2 p-3 rounded-lg bg-green-50 dark:bg-green-950/30 border border-green-200 dark:border-green-800">
                  <ShieldCheck className="h-6 w-6 text-green-600 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-semibold text-green-700 dark:text-green-400">✅ Cautelar em dia</p>
                    <p className="text-[10px] text-green-600/80 dark:text-green-500/80">Veículo sem restrições verificadas</p>
                  </div>
                </div>
              )}

              {vehicle.city && (
                <p className="text-sm text-muted-foreground flex items-center gap-1">
                  <MapPin className="h-4 w-4" /> {vehicle.city}{vehicle.region ? `, ${vehicle.region}` : ''}
                </p>
              )}

              <p className="text-xs text-muted-foreground flex items-center gap-1">
                <Eye className="h-3 w-3" /> {vehicle.views_count} visualizações
              </p>

              {/* Contact */}
              {user && vehicle.profile && (
                <Card>
                  <CardContent className="p-4 space-y-3">
                    <p className="font-semibold">{vehicle.profile.name}</p>
                    <Button
                      className="w-full gap-2"
                      disabled={isRevealing}
                      onClick={() => {
                        void openWhatsApp(
                          'vehicle',
                          vehicle.id,
                          () => `Olá! Vi seu anúncio do ${vehicle.brand} ${vehicle.model} ${vehicle.year} no i-tudo Auto e tenho interesse!`,
                        );
                      }}
                    >
                      {isRevealing ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <MessageCircle className="h-4 w-4" />
                      )}
                      {isRevealing ? 'Obtendo contato…' : 'Chamar no WhatsApp'}
                    </Button>
                  </CardContent>
                </Card>
              )}

              <ShareButtons
                url={shareUrl}
                title={shareText}
                description={vehicle.description || `${vehicle.brand} ${vehicle.model} ${vehicle.year}`}
                price={vehicle.price}
                listingId={vehicle.id}
                type="vehicle"
              />
            </div>
          </div>

          {/* Optionals */}
          {vehicle.optional_features && vehicle.optional_features.length > 0 && (
            <div className="mt-8">
              <h2 className="text-lg font-semibold mb-3">Opcionais</h2>
              <div className="flex flex-wrap gap-2">
                {vehicle.optional_features.map((opt) => (
                  <Badge key={opt} variant="secondary">{opt}</Badge>
                ))}
              </div>
            </div>
          )}

          {/* Description */}
          {vehicle.description && (
            <div className="mt-6">
              <h2 className="text-lg font-semibold mb-3">Descrição</h2>
              <p className="text-muted-foreground whitespace-pre-line">{vehicle.description}</p>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}