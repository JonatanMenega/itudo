import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY not configured");

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Gather system health data
    const [
      { count: listingsCount },
      { count: jobsCount },
      { count: candidatesCount },
      { count: vehiclesCount },
      { count: usersCount },
      { data: recentListings },
      { data: recentVehicles },
      { data: expiredListings },
      { data: expiredVehicles },
      { data: blockedUsers },
    ] = await Promise.all([
      supabase.from("listings").select("id", { count: "exact", head: true }),
      supabase.from("job_listings").select("id", { count: "exact", head: true }),
      supabase.from("job_candidates").select("id", { count: "exact", head: true }),
      supabase.from("vehicles").select("id", { count: "exact", head: true }),
      supabase.from("profiles").select("id", { count: "exact", head: true }),
      supabase.from("listings").select("id, title, status, created_at, views_count, shares_count").order("created_at", { ascending: false }).limit(5),
      supabase.from("vehicles").select("id, brand, model, year, status, created_at, cautelar_verified").order("created_at", { ascending: false }).limit(5),
      supabase.from("listings").select("id, title, expires_at").lt("expires_at", new Date().toISOString()).eq("status", "active").limit(10),
      supabase.from("vehicles").select("id, brand, model, expires_at").lt("expires_at", new Date().toISOString()).eq("status", "active").limit(10),
      supabase.from("profiles").select("id, name, is_blocked").eq("is_blocked", true),
    ]);

    // Check vehicles without cautelar
    const { data: noCautelar } = await supabase
      .from("vehicles")
      .select("id, brand, model, year")
      .eq("cautelar_verified", false)
      .eq("status", "active")
      .limit(10);

    // Check listings without images
    const { data: allActiveListings } = await supabase
      .from("listings")
      .select("id, title, images:listing_images(id)")
      .eq("status", "active")
      .limit(100);
    
    const noImageListings = allActiveListings?.filter(l => !l.images || l.images.length === 0) || [];

    const systemContext = `
## Estado Atual do Sistema i-tudo

### Contadores
- Anúncios: ${listingsCount || 0}
- Vagas: ${jobsCount || 0}
- Candidatos: ${candidatesCount || 0}
- Veículos: ${vehiclesCount || 0}
- Usuários: ${usersCount || 0}

### Anúncios Recentes
${recentListings?.map(l => `- "${l.title}" (${l.status}) - ${l.views_count} views, ${l.shares_count} shares`).join("\n") || "Nenhum"}

### Veículos Recentes
${recentVehicles?.map(v => `- ${v.brand} ${v.model} ${v.year} (${v.status}) - Cautelar: ${v.cautelar_verified ? "✅" : "❌"}`).join("\n") || "Nenhum"}

### Problemas Detectados
- Anúncios expirados ainda ativos: ${expiredListings?.length || 0}
${expiredListings?.map(l => `  - "${l.title}" (expira: ${l.expires_at})`).join("\n") || ""}
- Veículos expirados ainda ativos: ${expiredVehicles?.length || 0}
${expiredVehicles?.map(v => `  - ${v.brand} ${v.model} (expira: ${v.expires_at})`).join("\n") || ""}
- Veículos sem cautelar verificada: ${noCautelar?.length || 0}
${noCautelar?.slice(0, 5).map(v => `  - ${v.brand} ${v.model} ${v.year}`).join("\n") || ""}
- Anúncios sem imagens: ${noImageListings.length}
${noImageListings.slice(0, 5).map(l => `  - "${l.title}"`).join("\n") || ""}
- Usuários bloqueados: ${blockedUsers?.length || 0}

### Stack Técnica
- Frontend: React + Vite + TypeScript + Tailwind CSS + shadcn/ui
- Backend: Supabase (PostgreSQL + Edge Functions + Storage + Auth)
- IA: Lovable AI Gateway (Gemini/GPT)
- PWA: vite-plugin-pwa
- Hospedagem: Lovable Cloud
`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          {
            role: "system",
            content: `Você é a IA Desenvolvedora do i-tudo, uma plataforma brasileira de marketplace. 
Seu papel é analisar o estado do sistema e gerar um relatório detalhado em português brasileiro com:

1. **🔴 Bugs e Erros Críticos** — Problemas que precisam de atenção imediata
2. **🟡 Alertas e Inconsistências** — Itens que podem causar problemas
3. **🟢 Status Saudável** — O que está funcionando bem
4. **💡 Sugestões de Melhoria** — Ideias para otimizar a plataforma
5. **📊 Métricas e Insights** — Análise dos números

Use emojis, seja direto e profissional. Formate com markdown. Priorize por severidade.
SEMPRE responda em português brasileiro.`,
          },
          {
            role: "user",
            content: `Analise o estado atual do sistema e gere o relatório de monitoramento:\n\n${systemContext}`,
          },
        ],
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("AI Gateway error:", response.status, errorText);
      
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Limite de requisições excedido. Tente novamente em alguns minutos." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "Créditos insuficientes. Adicione créditos ao workspace." }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      
      throw new Error(`AI error: ${response.status}`);
    }

    const aiData = await response.json();
    const report = aiData.choices?.[0]?.message?.content || "Não foi possível gerar o relatório.";

    return new Response(JSON.stringify({ 
      report,
      stats: {
        listings: listingsCount || 0,
        jobs: jobsCount || 0,
        candidates: candidatesCount || 0,
        vehicles: vehiclesCount || 0,
        users: usersCount || 0,
      },
      issues: {
        expiredListings: expiredListings?.length || 0,
        expiredVehicles: expiredVehicles?.length || 0,
        noCautelar: noCautelar?.length || 0,
        noImages: noImageListings.length,
        blockedUsers: blockedUsers?.length || 0,
      },
      generatedAt: new Date().toISOString(),
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Dev monitor error:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
