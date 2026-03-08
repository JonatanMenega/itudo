import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ShareButtons } from "@/components/ShareButtons";
import { AuthGate } from "@/components/AuthGate";
import { VideoPlayer } from "@/components/VideoPlayer";
import { MessageCircle, MapPin, Eye, Clock, Share2 } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";
import { useAuth } from "@/hooks/useAuth";
import type { Listing } from "@/types/marketplace";
import { useState } from "react";

interface ListingDialogProps {
  listing: Listing | null;
  onClose: () => void;
}

export function ListingDialog({ listing, onClose }: ListingDialogProps) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const { isAuthenticated } = useAuth();
  
  if (!listing) return null;

  const images = listing.images || [];
  const videos = listing.videos || [];
  const currentImage = images[currentImageIndex];

  const contactWhatsApp = () => {
    const phone = listing.profile?.whatsapp?.replace(/\D/g, '');
    const priceText = listing.price
      ? `\n💰 Valor: ${new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(listing.price)}`
      : '';
    const message = encodeURIComponent(
      `Olá! Vi seu anúncio no *i-tudo* e tenho interesse:\n\n` +
      `📦 *${listing.title}*${priceText}\n\n` +
      `Podemos negociar?`
    );
    window.open(`https://wa.me/${phone}?text=${message}`, '_blank');
  };

  const formatPrice = (price?: number) => {
    if (!price) return null;
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(price);
  };

  return (
    <Dialog open={!!listing} onOpenChange={() => onClose()}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-start justify-between gap-4">
            <div>
              <DialogTitle className="text-xl">{listing.title}</DialogTitle>
              <div className="flex flex-wrap gap-2 mt-2">
                <Badge variant={listing.type === 'produto' ? 'default' : 'secondary'}>
                  {listing.type === 'produto' ? 'Produto' : 'Serviço'}
                </Badge>
                {listing.category && (
                  <Badge variant="outline">{listing.category.name}</Badge>
                )}
              </div>
            </div>
            {listing.price && (
              <span className="text-2xl font-bold text-primary">
                {formatPrice(listing.price)}
              </span>
            )}
          </div>
        </DialogHeader>

        {/* Image gallery */}
        {images.length > 0 && (
          <div className="space-y-2">
            <div className="relative aspect-video bg-muted rounded-lg overflow-hidden">
              <img
                src={currentImage?.url}
                alt={listing.title}
                className="w-full h-full object-contain"
              />
            </div>
            {images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-2">
                {images.map((img, index) => (
                  <button
                    key={img.id}
                    onClick={() => setCurrentImageIndex(index)}
                    className={`flex-shrink-0 w-16 h-16 rounded border-2 overflow-hidden ${
                      index === currentImageIndex ? 'border-primary' : 'border-transparent'
                    }`}
                  >
                    <img src={img.url} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Videos */}
        {videos.length > 0 && (
          <div className="space-y-3">
            <h4 className="font-semibold">Vídeos</h4>
            {videos.map((video) => (
              <VideoPlayer key={video.id} video={video} />
            ))}
          </div>
        )}

        {/* Description */}
        <div className="space-y-4">
          <div>
            <h4 className="font-semibold mb-2">Descrição</h4>
            <p className="text-muted-foreground whitespace-pre-wrap">
              {listing.description}
            </p>
          </div>

          {/* Info */}
          <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
            {(listing.city || listing.region) && (
              <span className="flex items-center gap-1">
                <MapPin className="h-4 w-4" />
                {[listing.city, listing.region].filter(Boolean).join(', ')}
              </span>
            )}
            <span className="flex items-center gap-1">
              <Eye className="h-4 w-4" />
              {listing.views_count} visualizações
            </span>
            <span className="flex items-center gap-1">
              <Share2 className="h-4 w-4" />
              {listing.shares_count} compartilhamentos
            </span>
            <span className="flex items-center gap-1">
              <Clock className="h-4 w-4" />
              {formatDistanceToNow(new Date(listing.created_at), { 
                addSuffix: true, 
                locale: ptBR 
              })}
            </span>
          </div>

          {/* Advertiser - only show details when logged in */}
          {listing.profile && (
            <div className="border-t pt-4">
              <h4 className="font-semibold mb-2">Anunciante</h4>
              {isAuthenticated ? (
                <>
                  <p className="text-muted-foreground">{listing.profile.name}</p>
                  {listing.profile.city && (
                    <p className="text-sm text-muted-foreground">
                      {[listing.profile.city, listing.profile.region].filter(Boolean).join(', ')}
                    </p>
                  )}
                </>
              ) : (
                <p className="text-sm text-muted-foreground">Faça login para ver os dados do anunciante</p>
              )}
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex gap-3 pt-4 border-t">
          {isAuthenticated ? (
            <Button className="flex-1 gap-2" size="lg" onClick={contactWhatsApp}>
              <MessageCircle className="h-5 w-5" />
              Falar com o anunciante
            </Button>
          ) : (
            <AuthGate className="flex-1 h-11" message="Login para contatar" />
          )}
          <ShareButtons
            listingId={listing.id}
            title={listing.title}
            description={listing.description}
            price={listing.price}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}
