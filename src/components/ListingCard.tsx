import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ShareButtons } from "@/components/ShareButtons";
import { AuthGate } from "@/components/AuthGate";
import { MessageCircle, MapPin, Eye, Clock, Play } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";
import { useAuth } from "@/hooks/useAuth";
import type { Listing } from "@/types/marketplace";

interface ListingCardProps {
  listing: Listing;
  onViewDetails?: (listing: Listing) => void;
}

export function ListingCard({ listing, onViewDetails }: ListingCardProps) {
  const { isAuthenticated } = useAuth();
  const primaryImage = listing.images?.find(img => img.is_primary) || listing.images?.[0];
  const hasVideo = listing.videos && listing.videos.length > 0;
  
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
    <Card className="overflow-hidden hover:shadow-xl transition-all duration-300 group border-border/50 hover:border-primary/30">
      {/* Image */}
      <div 
        className="relative h-52 bg-muted cursor-pointer overflow-hidden"
        onClick={() => onViewDetails?.(listing)}
      >
        {primaryImage ? (
          <img
            src={primaryImage.url}
            alt={listing.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/10 to-primary/5">
            <span className="text-5xl">📦</span>
          </div>
        )}
        
        {/* Overlay badges */}
        <div className="absolute top-3 left-3 flex gap-2">
          <Badge 
            variant={listing.type === 'produto' ? 'default' : 'secondary'}
            className="shadow-md"
          >
            {listing.type === 'produto' ? 'Produto' : 'Serviço'}
          </Badge>
        </div>

        {hasVideo && (
          <div className="absolute top-3 right-3">
            <div className="w-8 h-8 rounded-full bg-black/60 flex items-center justify-center">
              <Play className="h-4 w-4 text-white ml-0.5" />
            </div>
          </div>
        )}

        {/* Price overlay */}
        {listing.price && (
          <div className="absolute bottom-3 right-3">
            <span className="bg-primary text-primary-foreground font-bold px-3 py-1.5 rounded-lg text-sm shadow-lg">
              {formatPrice(listing.price)}
            </span>
          </div>
        )}
      </div>

      <CardHeader className="pb-2 pt-4">
        <h3 
          className="font-semibold text-lg line-clamp-2 cursor-pointer hover:text-primary transition-colors"
          onClick={() => onViewDetails?.(listing)}
        >
          {listing.title}
        </h3>
        
        {listing.category && (
          <Badge variant="outline" className="w-fit text-xs">
            {listing.category.name}
          </Badge>
        )}
      </CardHeader>

      <CardContent className="pb-2">
        <p className="text-muted-foreground text-sm line-clamp-2">
          {listing.description}
        </p>
        
        <div className="flex flex-wrap gap-3 mt-3 text-xs text-muted-foreground">
          {(listing.city || listing.region) && (
            <span className="flex items-center gap-1">
              <MapPin className="h-3 w-3" />
              {[listing.city, listing.region].filter(Boolean).join(', ')}
            </span>
          )}
          <span className="flex items-center gap-1">
            <Eye className="h-3 w-3" />
            {listing.views_count}
          </span>
          <span className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {formatDistanceToNow(new Date(listing.created_at), { 
              addSuffix: true, 
              locale: ptBR 
            })}
          </span>
        </div>
      </CardContent>

      <CardFooter className="flex gap-2 pt-2">
        {isAuthenticated ? (
          <Button 
            className="flex-1 gap-2"
            onClick={contactWhatsApp}
          >
            <MessageCircle className="h-4 w-4" />
            Contato
          </Button>
        ) : (
          <AuthGate className="flex-1" message="Login p/ contato" />
        )}
        <ShareButtons
          listingId={listing.id}
          title={listing.title}
          description={listing.description}
          price={listing.price}
        />
      </CardFooter>
    </Card>
  );
}
