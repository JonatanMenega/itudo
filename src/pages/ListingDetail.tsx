import { useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useListing } from "@/hooks/useListings";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ShareButtons } from "@/components/ShareButtons";
import { MessageCircle, MapPin, Eye, Clock, Share2, ArrowLeft } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";
import { useState } from "react";
import { Helmet } from "react-helmet-async";

export default function ListingDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: listing, isLoading, error } = useListing(id || "");
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  useEffect(() => {
    if (error) {
      navigate("/marketplace");
    }
  }, [error, navigate]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <Header />
        <main className="flex-1 container py-8">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-muted rounded w-1/3" />
            <div className="h-96 bg-muted rounded" />
            <div className="h-4 bg-muted rounded w-2/3" />
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!listing) {
    return null;
  }

  const images = listing.images || [];
  const currentImage = images[currentImageIndex];
  const primaryImage = images.find(img => img.is_primary) || images[0];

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

  const pageUrl = `${window.location.origin}/anuncio/${listing.id}`;
  const ogImageUrl = primaryImage?.url || `${window.location.origin}/placeholder.svg`;

  return (
    <>
      <Helmet>
        <title>{listing.title} - SOG Marketplace</title>
        <meta name="description" content={listing.description?.slice(0, 160)} />
        
        {/* Open Graph */}
        <meta property="og:type" content="product" />
        <meta property="og:url" content={pageUrl} />
        <meta property="og:title" content={listing.title} />
        <meta property="og:description" content={listing.description?.slice(0, 160)} />
        <meta property="og:image" content={ogImageUrl} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:site_name" content="SOG Marketplace" />
        
        {/* Twitter */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={listing.title} />
        <meta name="twitter:description" content={listing.description?.slice(0, 160)} />
        <meta name="twitter:image" content={ogImageUrl} />
      </Helmet>

      <div className="min-h-screen flex flex-col bg-background">
        <Header />

        <main className="flex-1 container py-8">
          {/* Back button */}
          <Button
            variant="ghost"
            className="mb-4 gap-2"
            onClick={() => navigate("/marketplace")}
          >
            <ArrowLeft className="h-4 w-4" />
            Voltar ao Marketplace
          </Button>

          <div className="grid lg:grid-cols-2 gap-8">
            {/* Galeria de imagens */}
            <div className="space-y-4">
              {images.length > 0 ? (
                <>
                  <div className="relative aspect-square bg-muted rounded-lg overflow-hidden">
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
                          className={`flex-shrink-0 w-20 h-20 rounded border-2 overflow-hidden ${
                            index === currentImageIndex ? 'border-primary' : 'border-transparent'
                          }`}
                        >
                          <img
                            src={img.url}
                            alt=""
                            className="w-full h-full object-cover"
                          />
                        </button>
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <div className="aspect-square bg-muted rounded-lg flex items-center justify-center text-muted-foreground">
                  Sem imagem
                </div>
              )}
            </div>

            {/* Detalhes do anúncio */}
            <div className="space-y-6">
              <div>
                <div className="flex flex-wrap gap-2 mb-3">
                  <Badge variant={listing.type === 'produto' ? 'default' : 'secondary'}>
                    {listing.type === 'produto' ? 'Produto' : 'Serviço'}
                  </Badge>
                  {listing.category && (
                    <Badge variant="outline">{listing.category.name}</Badge>
                  )}
                </div>
                
                <h1 className="text-2xl md:text-3xl font-bold mb-2">{listing.title}</h1>
                
                {listing.price && (
                  <p className="text-3xl font-bold text-primary">
                    {formatPrice(listing.price)}
                  </p>
                )}
              </div>

              {/* Descrição */}
              <div>
                <h2 className="font-semibold text-lg mb-2">Descrição</h2>
                <p className="text-muted-foreground whitespace-pre-wrap">
                  {listing.description}
                </p>
              </div>

              {/* Informações */}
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

              {/* Anunciante */}
              {listing.profile && (
                <div className="border-t pt-4">
                  <h3 className="font-semibold mb-2">Anunciante</h3>
                  <p className="text-muted-foreground">{listing.profile.name}</p>
                  {listing.profile.city && (
                    <p className="text-sm text-muted-foreground">
                      {[listing.profile.city, listing.profile.region].filter(Boolean).join(', ')}
                    </p>
                  )}
                </div>
              )}

              {/* Ações */}
              <div className="flex gap-3 pt-4 border-t">
                <Button className="flex-1 gap-2" size="lg" onClick={contactWhatsApp}>
                  <MessageCircle className="h-5 w-5" />
                  Falar com o anunciante
                </Button>
                <ShareButtons
                  listingId={listing.id}
                  title={listing.title}
                  description={listing.description}
                />
              </div>
            </div>
          </div>
        </main>

        <Footer />
      </div>
    </>
  );
}