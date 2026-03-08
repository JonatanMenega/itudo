import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Share2, MessageCircle, Facebook, Twitter, Linkedin, Send, Copy, Check, Instagram, Video, ChevronLeft } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

import promoAnuncieGratis from "@/assets/promo/promo-anuncie-gratis.jpg";
import promoAuto from "@/assets/promo/promo-auto.jpg";
import promoVagas from "@/assets/promo/promo-vagas.jpg";
import promoMarketplace from "@/assets/promo/promo-marketplace.jpg";
import promoCompleto from "@/assets/promo/promo-completo.jpg";
import ogImage from "../../public/og-image.png";

const APP_URL = "https://group-biz-link.lovable.app";

interface PromoAsset {
  id: string;
  label: string;
  description: string;
  image: string;
  shareText: string;
  type: 'image' | 'video';
  videoUrl?: string;
}

const promoAssets: PromoAsset[] = [
  {
    id: "geral",
    label: "i-tudo Completo",
    description: "Apresentação geral da plataforma",
    image: ogImage,
    shareText: `🇧🇷 i-tudo — Aqui você encontra TUDO!\n\n🛒 Marketplace — Compre e venda produtos e serviços\n🚗 Auto — Veículos com vistoria cautelar\n💼 Vagas — Oportunidades de emprego\n👥 Talentos — Profissionais qualificados\n\n✅ 100% gratuito · Contato direto via WhatsApp`,
    type: "image",
  },
  {
    id: "anuncie",
    label: "Anuncie Grátis",
    description: "Destaque o app com mockup do celular",
    image: promoAnuncieGratis,
    shareText: `📱 Conheça o i-tudo!\n\nAnuncie GRÁTIS seus produtos, veículos e serviços!\n\n🛒 Produtos · 🚗 Veículos · 💼 Vagas · 👥 Talentos\n\nBaixe agora e comece a vender!`,
    type: "image",
  },
  {
    id: "auto",
    label: "i-tudo Auto",
    description: "Propaganda de veículos",
    image: promoAuto,
    shareText: `🚗 Procurando um carro?\n\nNo i-tudo Auto você encontra:\n✅ Vistoria Cautelar\n✅ Fotos Profissionais\n✅ Contato direto via WhatsApp\n\nCompre com segurança!`,
    type: "image",
  },
  {
    id: "vagas",
    label: "Vagas de Emprego",
    description: "Propaganda de vagas e talentos",
    image: promoVagas,
    shareText: `💼 Vagas de Emprego no i-tudo!\n\nEncontre oportunidades na sua região.\nCadastre seu currículo GRÁTIS!\n\n👥 Empresas encontram talentos\n🎯 Candidatos encontram vagas`,
    type: "image",
  },
  {
    id: "marketplace",
    label: "Marketplace",
    description: "Compre e venda pelo WhatsApp",
    image: promoMarketplace,
    shareText: `🛒 Marketplace i-tudo\n\nCompre e venda pelo WhatsApp!\n100% Gratuito · Sem intermediários\n\nEletrônicos, roupas, casa, serviços e muito mais!`,
    type: "image",
  },
  {
    id: "completo",
    label: "Tudo em um só lugar",
    description: "Banner horizontal para Facebook/Twitter",
    image: promoCompleto,
    shareText: `🇧🇷 i-tudo — Tudo em um só lugar!\n\n🛒 Marketplace · 🚗 Auto · 💼 Vagas · 👥 Talentos\n\nBaixe o app grátis e descubra!`,
    type: "image",
  },
];

const socialPlatforms = [
  { id: "whatsapp", label: "WhatsApp", icon: MessageCircle, color: "text-green-600" },
  { id: "facebook", label: "Facebook", icon: Facebook, color: "text-blue-600" },
  { id: "twitter", label: "Twitter / X", icon: Twitter, color: "text-sky-500" },
  { id: "linkedin", label: "LinkedIn", icon: Linkedin, color: "text-blue-700" },
  { id: "telegram", label: "Telegram", icon: Send, color: "text-blue-400" },
  { id: "instagram", label: "Instagram", icon: Instagram, color: "text-pink-500" },
  { id: "tiktok", label: "TikTok", icon: Video, color: "text-foreground" },
  { id: "copy", label: "Copiar link", icon: Copy, color: "text-muted-foreground" },
] as const;

type SocialPlatformId = typeof socialPlatforms[number]["id"];

export function ShareAppButton() {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<PromoAsset | null>(null);
  const [copied, setCopied] = useState(false);

  const handleShare = async (platformId: SocialPlatformId) => {
    if (!selected) return;
    const shareUrl = APP_URL;
    // OG URL for platforms that crawl for meta tags (serves dynamic OG HTML to bots, redirects humans)
    const ogUrl = `https://ydafaawlriqthflbgkrh.supabase.co/functions/v1/og-image?type=promo&promo=${selected.id}`;
    const text = `${selected.shareText}\n\n${shareUrl}`;

    switch (platformId) {
      case "whatsapp":
        window.open(`https://wa.me/?text=${encodeURIComponent(`${selected.shareText}\n\n${ogUrl}`)}`, "_blank");
        break;
      case "facebook":
        window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(ogUrl)}&quote=${encodeURIComponent(selected.shareText)}`, "_blank", "width=600,height=400");
        break;
      case "twitter":
        window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(selected.shareText)}&url=${encodeURIComponent(ogUrl)}`, "_blank", "width=600,height=400");
        break;
      case "linkedin":
        window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(ogUrl)}`, "_blank", "width=600,height=400");
        break;
      case "telegram":
        window.open(`https://t.me/share/url?url=${encodeURIComponent(ogUrl)}&text=${encodeURIComponent(selected.shareText)}`, "_blank");
        break;
      case "instagram":
      case "tiktok":
        try {
          await navigator.clipboard.writeText(text);
          toast({ title: "Texto copiado!", description: `Cole no ${platformId === "instagram" ? "Instagram" : "TikTok"} Stories ou Direct.` });
        } catch {
          toast({ title: "Erro ao copiar", variant: "destructive" });
        }
        break;
      case "copy":
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
          toast({ title: "Copiado!", description: "Texto e link copiados para a área de transferência." });
          setTimeout(() => setCopied(false), 2000);
        } catch {
          toast({ title: "Erro ao copiar", variant: "destructive" });
        }
        break;
    }
  };

  const resetAndClose = () => {
    setSelected(null);
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) resetAndClose(); else setOpen(true); }}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2">
          <Share2 className="h-4 w-4" />
          <span className="hidden sm:inline">Compartilhar App</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        {!selected ? (
          <>
            <DialogHeader>
              <DialogTitle className="text-lg">Escolha a propaganda para compartilhar</DialogTitle>
            </DialogHeader>
            <div className="grid grid-cols-2 gap-3 mt-2">
              {promoAssets.map((asset) => (
                <button
                  key={asset.id}
                  onClick={() => setSelected(asset)}
                  className="group relative rounded-xl overflow-hidden border-2 border-transparent hover:border-primary transition-all focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <img
                    src={asset.image}
                    alt={asset.label}
                    className="w-full aspect-square object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-3">
                    <p className="text-white text-sm font-semibold leading-tight">{asset.label}</p>
                    <p className="text-white/70 text-xs mt-0.5">{asset.description}</p>
                  </div>
                </button>
              ))}
            </div>
          </>
        ) : (
          <>
            <DialogHeader>
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setSelected(null)}>
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <DialogTitle className="text-lg">Compartilhar: {selected.label}</DialogTitle>
              </div>
            </DialogHeader>

            {/* Preview */}
            <div className="rounded-xl overflow-hidden border bg-muted">
              <img
                src={selected.image}
                alt={selected.label}
                className="w-full max-h-64 object-contain bg-black/5"
              />
              <div className="p-3 text-xs text-muted-foreground whitespace-pre-line leading-relaxed max-h-28 overflow-y-auto">
                {selected.shareText}
              </div>
            </div>

            {/* Social buttons */}
            <div className="grid grid-cols-2 gap-2 mt-1">
              {socialPlatforms.map((platform) => {
                const Icon = platform.icon;
                const isCopy = platform.id === "copy";
                return (
                  <Button
                    key={platform.id}
                    variant="outline"
                    className="gap-2 justify-start h-11"
                    onClick={() => handleShare(platform.id)}
                  >
                    {isCopy && copied ? (
                      <Check className={cn("h-4 w-4", platform.color)} />
                    ) : (
                      <Icon className={cn("h-4 w-4", platform.color)} />
                    )}
                    {isCopy && copied ? "Copiado!" : platform.label}
                  </Button>
                );
              })}
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
