import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { SEOHead as SEO } from '@/components/SEO';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useVehicle } from '@/hooks/useVehicles';
import { useAuth } from '@/hooks/useAuth';
import { ShareButtons } from '@/components/ShareButtons';
import {
  Car, Calendar, Gauge, Fuel, MapPin, Eye, ArrowLeft,
  MessageCircle, Settings, Palette, Cog,
} from 'lucide-react';

export default function VehicleDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: vehicle, isLoading } = useVehicle(id || '');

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
  const primaryImage = allImages.find(img => img.is_primary) || allImages[0];
  const shareUrl = `${window.location.origin}/veiculo/${vehicle.id}`;
  const shareText = `${vehicle.brand} ${vehicle.model} ${vehicle.year}${vehicle.price ? ` - R$ ${vehicle.price.toLocaleString('pt-BR')}` : ''}`;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <SEO
        title={`${vehicle.brand} ${vehicle.model} ${vehicle.year} | I-TUDO AUTO`}
        description={`${vehicle.brand} ${vehicle.model} ${vehicle.year}${vehicle.version ? ` ${vehicle.version}` : ''}${vehicle.price ? ` por R$ ${vehicle.price.toLocaleString('pt-BR')}` : ''}`}
      />
      <Header />

      <main className="flex-1">
        <div className="container py-6 max-w-5xl">
          <Button variant="ghost" onClick={() => navigate('/auto')} className="mb-4 gap-2">
            <ArrowLeft className="h-4 w-4" /> Voltar
          </Button>

          <div className="grid md:grid-cols-5 gap-6">
            {/* Images */}
            <div className="md:col-span-3">
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                {primaryImage ? (
                  <img
                    src={primaryImage.url}
                    alt={`${vehicle.brand} ${vehicle.model}`}
                    className="w-full h-72 md:h-96 object-cover rounded-xl"
                  />
                ) : (
                  <div className="w-full h-72 md:h-96 bg-muted rounded-xl flex items-center justify-center">
                    <Car className="h-24 w-24 text-muted-foreground/20" />
                  </div>
                )}
                {allImages.length > 1 && (
                  <div className="flex gap-2 mt-3 overflow-x-auto pb-2">
                    {allImages.map((img) => (
                      <img
                        key={img.id}
                        src={img.url}
                        alt=""
                        className="h-16 w-24 object-cover rounded-lg border flex-shrink-0"
                      />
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
                      onClick={() => {
                        const msg = encodeURIComponent(
                          `Olá! Vi seu anúncio do ${vehicle.brand} ${vehicle.model} ${vehicle.year} no iTudo Auto e tenho interesse!`
                        );
                        window.open(`https://wa.me/55${vehicle.profile!.whatsapp}?text=${msg}`, '_blank');
                      }}
                    >
                      <MessageCircle className="h-4 w-4" /> Chamar no WhatsApp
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
