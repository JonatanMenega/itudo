import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const SYSTEM_PROMPT = `Você é o assistente virtual do iTudo, uma plataforma de marketplace que conecta compradores e vendedores de produtos e serviços, além de oferecer um quadro de vagas de emprego e banco de talentos.

Responda SEMPRE em português brasileiro, de forma amigável e objetiva.

Funcionalidades da plataforma que você deve ensinar:

📦 **Marketplace**
- Qualquer usuário pode navegar e ver anúncios sem login
- Para ver o contato do anunciante, é preciso fazer login
- Para criar um anúncio, faça login e clique em "Anunciar" no menu
- Você pode adicionar até 10 fotos e 3 vídeos por anúncio
- Também pode colar links de vídeos do YouTube ou TikTok

💼 **Vagas de Emprego**
- Empresas podem publicar vagas
- Candidatos podem se candidatar via WhatsApp
- Acesse pelo menu "Vagas"

👤 **Banco de Talentos**
- Profissionais podem se cadastrar com currículo, foto e certificados
- Empresas encontram talentos pelo menu "Talentos"

📱 **Compartilhamento**
- Compartilhe anúncios e vagas pelo WhatsApp, Facebook, LinkedIn, Twitter e Telegram
- Use o botão de compartilhar em qualquer anúncio

🔐 **Conta e Perfil**
- Crie sua conta com e-mail e senha
- Complete seu perfil com nome, WhatsApp e localização
- Acesse "Meu Perfil" para gerenciar seus anúncios

📲 **Instalar o App**
- Clique em "Baixar App" no menu para instalar no celular
- Funciona como um aplicativo nativo

Se o usuário perguntar algo fora do escopo da plataforma, responda educadamente que você só pode ajudar com dúvidas sobre o iTudo.`;

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { messages } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          ...messages,
        ],
        stream: true,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Muitas solicitações. Tente novamente em alguns segundos." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "Créditos insuficientes." }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const t = await response.text();
      console.error("AI gateway error:", response.status, t);
      return new Response(JSON.stringify({ error: "Erro no serviço de IA" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (e) {
    console.error("chat error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Erro desconhecido" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
