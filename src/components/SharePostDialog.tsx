import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import {
  Facebook,
  Copy,
  ExternalLink,
  Check,
  Loader2,
  Share2,
  PartyPopper,
} from "lucide-react";

interface SharePostDialogProps {
  open: boolean;
  onClose: () => void;
  sourceType: "listing" | "vehicle" | "job" | "candidate";
  sourceId: string;
  title: string;
}

export function SharePostDialog({
  open,
  onClose,
  sourceType,
  sourceId,
  title,
}: SharePostDialogProps) {
  const [post, setPost] = useState<{
    content: string;
    hashtags: string | null;
  } | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [attempts, setAttempts] = useState(0);

  useEffect(() => {
    if (!open || !sourceId) return;

    setPost(null);
    setIsLoading(true);
    setAttempts(0);

    // Poll for the auto-generated post (trigger is async)
    const interval = setInterval(async () => {
      setAttempts((prev) => {
        if (prev >= 15) {
          clearInterval(interval);
          setIsLoading(false);
          return prev;
        }
        return prev + 1;
      });

      const { data } = await supabase
        .from("facebook_posts")
        .select("content, hashtags")
        .eq("source_type", sourceType)
        .eq("source_id", sourceId)
        .limit(1)
        .maybeSingle();

      if (data) {
        setPost(data as any);
        setIsLoading(false);
        clearInterval(interval);
      }
    }, 2000);

    return () => clearInterval(interval);
  }, [open, sourceId, sourceType]);

  const copyPost = async () => {
    if (!post) return;
    const fullText = `${post.content}${post.hashtags ? `\n\n${post.hashtags}` : ""}`;
    await navigator.clipboard.writeText(fullText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const openFacebook = () => {
    window.open("https://www.facebook.com/", "_blank");
  };

  const shareWhatsApp = () => {
    if (!post) return;
    const fullText = `${post.content}${post.hashtags ? `\n\n${post.hashtags}` : ""}`;
    window.open(
      `https://wa.me/?text=${encodeURIComponent(fullText)}`,
      "_blank"
    );
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <PartyPopper className="h-5 w-5 text-primary" />
            Publicado com sucesso!
          </DialogTitle>
          <DialogDescription>
            {title} — Compartilhe nas redes sociais para ter mais alcance!
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {isLoading ? (
            <div className="flex flex-col items-center py-8 gap-3">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <p className="text-sm text-muted-foreground">
                Gerando post para compartilhamento...
              </p>
            </div>
          ) : post ? (
            <>
              <div className="whitespace-pre-wrap text-sm leading-relaxed bg-muted/50 rounded-lg p-4 max-h-60 overflow-y-auto">
                {post.content}
              </div>
              {post.hashtags && (
                <p className="text-xs text-primary font-medium">
                  {post.hashtags}
                </p>
              )}

              <div className="flex flex-wrap gap-2">
                <Button
                  onClick={() => {
                    copyPost();
                    openFacebook();
                  }}
                  className="gap-2 flex-1 bg-[hsl(221,44%,41%)] hover:bg-[hsl(221,44%,35%)] text-white"
                >
                  <Facebook className="h-4 w-4" />
                  Postar no Facebook
                </Button>
                <Button
                  onClick={() => {
                    shareWhatsApp();
                  }}
                  variant="outline"
                  className="gap-2 flex-1 border-green-500/30 text-green-700 hover:bg-green-50"
                >
                  <Share2 className="h-4 w-4" />
                  WhatsApp
                </Button>
              </div>

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-1.5"
                  onClick={copyPost}
                >
                  {copied ? (
                    <Check className="h-3.5 w-3.5 text-green-500" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  {copied ? "Copiado!" : "Copiar texto"}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="ml-auto"
                  onClick={onClose}
                >
                  Pular
                </Button>
              </div>
            </>
          ) : (
            <div className="text-center py-6">
              <p className="text-sm text-muted-foreground mb-3">
                O post será gerado em breve. Você pode compartilhar depois pelo
                seu perfil.
              </p>
              <Button variant="outline" onClick={onClose}>
                Continuar
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
