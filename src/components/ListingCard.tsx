import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ShareButtons } from "@/components/ShareButtons";
import { MessageCircle, MapPin, Eye, Clock } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";
import type { Listing } from "@/types/marketplace";

interface ListingCardProps {
  listing: Listing;
  onViewDetails?: (listing: Listing) => void;
}

export function ListingCard({ listing, onViewDetails }: ListingCardProps) {
  const primaryImage = listing.images?.find(img => img.is_primary) || listing.images?.[0];
  
  const contactWhatsApp = () => {
    const phone = listing.profile?.whatsapp?.replace(/\D/g, '');
    const message = encodeURIComponent(`Olá! Vi seu anúncio "${listing.title}" no marketplace e tenho interesse.`);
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
    <Card className="overflow-hidden hover:shadow-lg transition-shadow">
      {/* Imagem */}
      <div 
        className="relative h-48 bg-muted cursor-pointer"
        onClick={() => onViewDetails?.(listing)}
      >
        {primaryImage ? (
          <img
            src={primaryImage.url}
            alt={listing.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-muted-foreground">
            Sem imagem
          </div>
        )}
        <Badge 
          variant={listing.type === 'produto' ? 'default' : 'secondary'}
          className="absolute top-2 left-2"
        >
          {listing.type === 'produto' ? 'Produto' : 'Serviço'}
        </Badge>
      </div>

      <CardHeader className="pb-2">
        <div className="flex justify-between items-start gap-2">
          <h3 
            className="font-semibold text-lg line-clamp-2 cursor-pointer hover:text-primary"
            onClick={() => onViewDetails?.(listing)}
          >
            {listing.title}
          </h3>
          {listing.price && (
            <span className="text-lg font-bold text-primary whitespace-nowrap">
              {formatPrice(listing.price)}
            </span>
          )}
        </div>
        
        {listing.category && (
          <Badge variant="outline" className="w-fit">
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
            {listing.views_count} visualizações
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
        <Button 
          className="flex-1 gap-2"
          onClick={contactWhatsApp}
        >
          <MessageCircle className="h-4 w-4" />
          Contato
        </Button>
        <ShareButtons
          listingId={listing.id}
          title={listing.title}
          description={listing.description}
        />
      </CardFooter>
    </Card>
  );
}
