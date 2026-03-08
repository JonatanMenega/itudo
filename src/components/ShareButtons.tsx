import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Share2, MessageCircle, Facebook, Twitter, Linkedin, Send, Copy, Check, Instagram, Video } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import type { SharePlatform } from "@/types/marketplace";

interface ShareButtonsProps {
  listingId: string;
  title: string;
  description: string;
  price?: number;
  url?: string;
  type?: 'listing' | 'job' | 'candidate' | 'vehicle';
}

export function ShareButtons({ listingId, title, description, price, url, type = 'listing' }: ShareButtonsProps) {
  const [copied, setCopied] = useState(false);
  
  const routePrefix = type === 'vehicle' ? '/veiculo' : type === 'job' ? '/vaga' : type === 'candidate' ? '/candidato' : '/anuncio';
  const directUrl = url || `${window.location.origin}${routePrefix}/${listingId}`;
  // URL with dynamic OG tags for social crawlers (bots get HTML with meta tags, humans get redirected)
  const ogUrl = `https://ydafaawlriqthflbgkrh.supabase.co/functions/v1/og-image?id=${listingId}&type=${type}`;
  const publishedUrl = `https://group-biz-link.lovable.app${routePrefix}/${listingId}`;
  const priceText = price ? `\n💰 ${new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(price)}` : '';
  const shareText = `${title}${priceText}\n\n${description.slice(0, 200)}${description.length > 200 ? '...' : ''}`;
  
  const trackShare = async (platform: SharePlatform) => {
    try {
      await supabase.from('listing_shares').insert({
        listing_id: listingId,
        platform,
      });
      
      // Incrementar contador de compartilhamentos diretamente
      const { data: listing } = await supabase
        .from('listings')
        .select('shares_count')
        .eq('id', listingId)
        .single();
        
      if (listing) {
        await supabase
          .from('listings')
          .update({ shares_count: (listing.shares_count || 0) + 1 })
          .eq('id', listingId);
      }
    } catch (error) {
      console.error('Erro ao rastrear compartilhamento:', error);
    }
  };

  const shareToWhatsApp = () => {
    trackShare('whatsapp');
    // Use OG URL so WhatsApp crawler gets image preview
    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(`${shareText}\n\n${ogUrl}`)}`;
    window.open(whatsappUrl, '_blank');
  };

  const shareToFacebook = () => {
    trackShare('facebook');
    // Use OG URL so Facebook crawler gets dynamic meta tags with images
    const facebookUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(ogUrl)}&quote=${encodeURIComponent(shareText)}`;
    window.open(facebookUrl, '_blank', 'width=600,height=400');
  };

  const shareToTwitter = () => {
    trackShare('twitter');
    const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(ogUrl)}`;
    window.open(twitterUrl, '_blank', 'width=600,height=400');
  };

  const shareToLinkedIn = () => {
    trackShare('linkedin');
    const linkedinUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(ogUrl)}`;
    window.open(linkedinUrl, '_blank', 'width=600,height=400');
  };

  const shareToTelegram = () => {
    trackShare('telegram');
    const telegramUrl = `https://t.me/share/url?url=${encodeURIComponent(ogUrl)}&text=${encodeURIComponent(shareText)}`;
    window.open(telegramUrl, '_blank');
  };

  const shareToInstagram = async () => {
    trackShare('instagram');
    // Instagram doesn't have a direct share URL - copy link and guide user
    try {
      await navigator.clipboard.writeText(`${shareText}\n\n${directUrl}`);
      toast({
        title: "Texto copiado!",
        description: "Cole no Instagram Stories ou Direct. O texto do anúncio foi copiado.",
      });
    } catch {
      toast({ title: "Erro ao copiar", variant: "destructive" });
    }
  };

  const shareToTikTok = async () => {
    trackShare('tiktok');
    try {
      await navigator.clipboard.writeText(`${shareText}\n\n${directUrl}`);
      toast({
        title: "Texto copiado!",
        description: "Cole no TikTok. O texto do anúncio foi copiado.",
      });
    } catch {
      toast({ title: "Erro ao copiar", variant: "destructive" });
    }
  };

  const copyLink = async () => {
    try {
      // Copy the direct URL for users to paste
      await navigator.clipboard.writeText(directUrl);
      setCopied(true);
      trackShare('copy');
      toast({
        title: "Link copiado!",
        description: "O link do anúncio foi copiado para a área de transferência.",
      });
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      toast({
        title: "Erro ao copiar",
        description: "Não foi possível copiar o link.",
        variant: "destructive",
      });
    }
  };

  // Removida dependência da Web Share API - sempre mostrar dropdown com opções

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2">
          <Share2 className="h-4 w-4" />
          Compartilhar
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuItem onClick={shareToWhatsApp} className="gap-2 cursor-pointer">
          <MessageCircle className="h-4 w-4 text-primary" />
          WhatsApp
        </DropdownMenuItem>
        <DropdownMenuItem onClick={shareToFacebook} className="gap-2 cursor-pointer">
          <Facebook className="h-4 w-4 text-primary" />
          Facebook
        </DropdownMenuItem>
        <DropdownMenuItem onClick={shareToTwitter} className="gap-2 cursor-pointer">
          <Twitter className="h-4 w-4 text-primary" />
          Twitter / X
        </DropdownMenuItem>
        <DropdownMenuItem onClick={shareToLinkedIn} className="gap-2 cursor-pointer">
          <Linkedin className="h-4 w-4 text-primary" />
          LinkedIn
        </DropdownMenuItem>
        <DropdownMenuItem onClick={shareToTelegram} className="gap-2 cursor-pointer">
          <Send className="h-4 w-4 text-primary" />
          Telegram
        </DropdownMenuItem>
        <DropdownMenuItem onClick={shareToInstagram} className="gap-2 cursor-pointer">
          <Instagram className="h-4 w-4 text-primary" />
          Instagram
        </DropdownMenuItem>
        <DropdownMenuItem onClick={shareToTikTok} className="gap-2 cursor-pointer">
          <Video className="h-4 w-4 text-primary" />
          TikTok
        </DropdownMenuItem>
        <DropdownMenuItem onClick={copyLink} className="gap-2 cursor-pointer">
          {copied ? (
            <Check className="h-4 w-4 text-primary" />
          ) : (
            <Copy className="h-4 w-4" />
          )}
          Copiar link
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
