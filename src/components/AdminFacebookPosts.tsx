import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import {
  Facebook,
  Copy,
  ExternalLink,
  Check,
  Trash2,
  Loader2,
  Clock,
  Package,
  Car,
  Briefcase,
  User,
  RefreshCw,
} from "lucide-react";

interface FacebookPost {
  id: string;
  source_type: string;
  source_id: string;
  title: string;
  content: string;
  hashtags: string | null;
  status: string;
  created_at: string;
  posted_at: string | null;
}

const SOURCE_ICONS: Record<string, any> = {
  listing: Package,
  vehicle: Car,
  job: Briefcase,
  candidate: User,
};

const SOURCE_LABELS: Record<string, string> = {
  listing: "Anúncio",
  vehicle: "Veículo",
  job: "Vaga",
  candidate: "Talento",
};

export function AdminFacebookPosts() {
  const [posts, setPosts] = useState<FacebookPost[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const fetchPosts = async () => {
    setIsLoading(true);
    const { data, error } = await supabase
      .from("facebook_posts")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(50);

    if (!error && data) {
      setPosts(data as unknown as FacebookPost[]);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    fetchPosts();

    // Realtime subscription
    const channel = supabase
      .channel("facebook_posts_changes")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "facebook_posts" },
        (payload) => {
          setPosts((prev) => [payload.new as unknown as FacebookPost, ...prev]);
          toast({ title: "📱 Novo post gerado automaticamente!" });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const copyPost = async (post: FacebookPost) => {
    const fullText = `${post.content}${post.hashtags ? `\n\n${post.hashtags}` : ""}`;
    await navigator.clipboard.writeText(fullText);
    setCopiedId(post.id);
    toast({ title: "📋 Post copiado!" });
    setTimeout(() => setCopiedId(null), 2000);
  };

  const markAsPosted = async (postId: string) => {
    const { error } = await supabase
      .from("facebook_posts")
      .update({ status: "posted", posted_at: new Date().toISOString() } as any)
      .eq("id", postId);

    if (!error) {
      setPosts((prev) =>
        prev.map((p) => (p.id === postId ? { ...p, status: "posted", posted_at: new Date().toISOString() } : p))
      );
      toast({ title: "✅ Marcado como postado!" });
    }
  };

  const dismissPost = async (postId: string) => {
    const { error } = await supabase
      .from("facebook_posts")
      .update({ status: "dismissed" } as any)
      .eq("id", postId);

    if (!error) {
      setPosts((prev) => prev.map((p) => (p.id === postId ? { ...p, status: "dismissed" } : p)));
    }
  };

  const openFacebookWithText = (post: FacebookPost) => {
    window.open("https://www.facebook.com/", "_blank");
  };

  const pendingPosts = posts.filter((p) => p.status === "pending");
  const postedPosts = posts.filter((p) => p.status === "posted");

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-[hsl(221,44%,41%)]/10">
            <Facebook className="h-6 w-6 text-[hsl(221,44%,41%)]" />
          </div>
          <div>
            <h2 className="text-xl font-display font-bold">Posts para Facebook</h2>
            <p className="text-sm text-muted-foreground">
              Posts gerados automaticamente quando novos anúncios são criados
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <Badge variant="default" className="gap-1">
            {pendingPosts.length} pendente(s)
          </Badge>
          <Badge variant="secondary" className="gap-1">
            {postedPosts.length} postado(s)
          </Badge>
          <Button variant="outline" size="sm" onClick={fetchPosts} className="gap-1.5">
            <RefreshCw className="h-3.5 w-3.5" />
            Atualizar
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      ) : pendingPosts.length === 0 && postedPosts.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center">
            <Facebook className="h-16 w-16 text-muted-foreground/30 mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">Nenhum post gerado ainda</h3>
            <p className="text-muted-foreground max-w-md mx-auto">
              Quando novos anúncios, veículos, vagas ou talentos forem cadastrados, posts para Facebook
              serão gerados automaticamente aqui.
            </p>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Pending posts */}
          {pendingPosts.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
                📌 Pendentes para postar
              </h3>
              {pendingPosts.map((post) => {
                const Icon = SOURCE_ICONS[post.source_type] || Package;
                return (
                  <Card key={post.id} className="border-primary/20">
                    <CardContent className="p-4 space-y-3">
                      <div className="flex items-start justify-between gap-2 flex-wrap">
                        <div className="flex items-center gap-2">
                          <Icon className="h-4 w-4 text-primary" />
                          <Badge variant="outline" className="text-xs">
                            {SOURCE_LABELS[post.source_type] || post.source_type}: {post.title}
                          </Badge>
                          <Badge variant="secondary" className="text-xs gap-1">
                            <Clock className="h-3 w-3" />
                            {new Date(post.created_at).toLocaleString("pt-BR")}
                          </Badge>
                        </div>
                        <div className="flex gap-1.5 shrink-0">
                          <Button size="sm" variant="outline" className="gap-1.5 h-8" onClick={() => copyPost(post)}>
                            {copiedId === post.id ? (
                              <Check className="h-3.5 w-3.5 text-green-500" />
                            ) : (
                              <Copy className="h-3.5 w-3.5" />
                            )}
                            {copiedId === post.id ? "Copiado!" : "Copiar"}
                          </Button>
                          <Button
                            size="sm"
                            className="gap-1.5 h-8 bg-[hsl(221,44%,41%)] hover:bg-[hsl(221,44%,35%)] text-white"
                            onClick={() => {
                              openFacebookWithText(post);
                              markAsPosted(post.id);
                            }}
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                            Postar
                          </Button>
                          <Button size="sm" variant="ghost" className="h-8 px-2" onClick={() => dismissPost(post.id)}>
                            <Trash2 className="h-3.5 w-3.5 text-muted-foreground" />
                          </Button>
                        </div>
                      </div>
                      <div className="whitespace-pre-wrap text-sm leading-relaxed bg-muted/50 rounded-lg p-3">
                        {post.content}
                      </div>
                      {post.hashtags && <p className="text-xs text-primary font-medium">{post.hashtags}</p>}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}

          {/* Posted history */}
          {postedPosts.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">
                ✅ Já postados
              </h3>
              {postedPosts.slice(0, 10).map((post) => {
                const Icon = SOURCE_ICONS[post.source_type] || Package;
                return (
                  <Card key={post.id} className="opacity-70">
                    <CardContent className="p-3 flex items-center gap-3">
                      <Icon className="h-4 w-4 text-muted-foreground shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{post.title}</p>
                        <p className="text-xs text-muted-foreground">
                          Postado em {post.posted_at ? new Date(post.posted_at).toLocaleString("pt-BR") : "?"}
                        </p>
                      </div>
                      <Button size="sm" variant="ghost" className="gap-1.5 h-7" onClick={() => copyPost(post)}>
                        <Copy className="h-3 w-3" />
                      </Button>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}
