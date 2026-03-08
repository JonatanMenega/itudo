import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Share2, MessageCircle, Facebook, Twitter, Linkedin, Send, Copy, Check } from "lucide-react";
import { toast } from "@/hooks/use-toast";

const APP_URL = "https://group-biz-link.lovable.app";
const APP_TITLE = "🇧🇷 i-tudo - Aqui você encontra TUDO!";
const APP_DESCRIPTION = `🛒 Marketplace — Compre e venda produtos e serviços
🚗 Auto — Encontre seu próximo veículo com vistoria cautelar
💼 Vagas — Oportunidades de emprego na sua região
👥 Talentos — Banco de profissionais qualificados

✅ 100% gratuito para anunciar
✅ Contato direto via WhatsApp
✅ Sem intermediários

Acesse agora e descubra tudo o que o i-tudo tem para você!`;

export function ShareAppButton() {
  const [copied, setCopied] = useState(false);
  const shareText = `${APP_TITLE}\n\n${APP_DESCRIPTION}`;

  // Use OG URL so social platforms fetch rich preview with banner image
  const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
  const ogUrl = `${supabaseUrl}/functions/v1/og-image?type=app`;

  const shareToWhatsApp = () => {
    window.open(`https://wa.me/?text=${encodeURIComponent(`${shareText}\n\n${APP_URL}`)}`, '_blank');
  };

  const shareToFacebook = () => {
    window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(ogUrl)}&quote=${encodeURIComponent(shareText)}`, '_blank', 'width=600,height=400');
  };

  const shareToTwitter = () => {
    window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(ogUrl)}`, '_blank', 'width=600,height=400');
  };

  const shareToLinkedIn = () => {
    window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(ogUrl)}`, '_blank', 'width=600,height=400');
  };

  const shareToTelegram = () => {
    window.open(`https://t.me/share/url?url=${encodeURIComponent(ogUrl)}&text=${encodeURIComponent(shareText)}`, '_blank');
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(APP_URL);
      setCopied(true);
      toast({ title: "Link copiado!", description: "O link do i-tudo foi copiado." });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast({ title: "Erro ao copiar", variant: "destructive" });
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2">
          <Share2 className="h-4 w-4" />
          <span className="hidden sm:inline">Compartilhar App</span>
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
        <DropdownMenuItem onClick={copyLink} className="gap-2 cursor-pointer">
          {copied ? <Check className="h-4 w-4 text-primary" /> : <Copy className="h-4 w-4" />}
          Copiar link
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
