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

    const body = await req.json();
    const action = body.action || "analyze"; // analyze | improve_promo | generate_slogans

    if (action === "analyze") {
      // Analyze current marketing materials and suggest improvements
      const { data: listings } = await supabase
        .from("listings")
        .select("id, title, description, views_count, shares_count, type")
        .eq("status", "active")
        .order("views_count", { ascending: true })
        .limit(15);

      const { data: topListings } = await supabase
        .from("listings")
        .select("id, title, description, views_count, shares_count, type")
        .eq("status", "active")
        .order("views_count", { ascending: false })
        .limit(5);

      const { data: jobs } = await supabase
        .from("job_listings")
        .select("id, title, description, company_name, views_count")
        .eq("status", "active")
        .order("views_count", { ascending: true })
        .limit(10);

      const context = `
## Anúncios com MENOS engajamento (precisam melhorar):
${listings?.map(l => `- "${l.title}" (${l.type}) — ${l.views_count} views, ${l.shares_count} shares`).join("\n") || "Nenhum"}

## Anúncios com MAIS engajamento (referência):
${topListings?.map(l => `- "${l.title}" (${l.type}) — ${l.views_count} views, ${l.shares_count} shares`).join("\n") || "Nenhum"}

## Vagas com menos engajamento:
${jobs?.map(j => `- "${j.title}" (${j.company_name || "?"}) — ${j.views_count} views`).join("\n") || "Nenhum"}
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
              content: `Você é a IA de Marketing do i-tudo, uma plataforma brasileira de marketplace, vagas e banco de talentos.
Analise os materiais de marketing e sugira melhorias para aumentar engajamento.

Gere um relatório em português brasileiro com:
1. **📊 Análise de Engajamento** — Diagnóstico dos anúncios com menos visualizações
2. **✍️ Sugestões de Títulos** — Títulos mais atrativos para os anúncios fracos
3. **📝 Sugestões de Descrições** — Como melhorar as descrições para converter mais
4. **📣 Estratégias de Divulgação** — Ideias para promover a plataforma
5. **🏷️ Slogans e Chamadas** — Frases de efeito para campanhas

Use emojis, markdown e seja direto. Foque em ações práticas.`,
            },
            {
              role: "user",
              content: `Analise o marketing atual e sugira melhorias:\n\n${context}`,
            },
          ],
        }),
      });

      if (!response.ok) {
        if (response.status === 429) {
          return new Response(JSON.stringify({ error: "Limite de requisições excedido." }), {
            status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }
        if (response.status === 402) {
          return new Response(JSON.stringify({ error: "Créditos insuficientes." }), {
            status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }
        throw new Error(`AI error: ${response.status}`);
      }

      const aiData = await response.json();
      const report = aiData.choices?.[0]?.message?.content || "Erro ao gerar relatório.";

      return new Response(JSON.stringify({
        report,
        stats: {
          lowEngagement: listings?.length || 0,
          topEngagement: topListings?.length || 0,
          jobsAnalyzed: jobs?.length || 0,
        },
        generatedAt: new Date().toISOString(),
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (action === "generate_facebook_posts") {
      // Fetch active listings, vehicles, and jobs for content
      const { data: listings } = await supabase
        .from("listings")
        .select("id, title, description, type, price, city, region, views_count")
        .eq("status", "active")
        .order("created_at", { ascending: false })
        .limit(10);

      const { data: vehicles } = await supabase
        .from("vehicles")
        .select("id, brand, model, year, price, mileage, city, region, color, fuel_type")
        .eq("status", "active")
        .order("created_at", { ascending: false })
        .limit(5);

      const { data: jobs } = await supabase
        .from("job_listings")
        .select("id, title, company_name, city, region, job_type, salary_min, salary_max")
        .eq("status", "active")
        .order("created_at", { ascending: false })
        .limit(5);

      const catalogContext = `
## Anúncios recentes:
${listings?.map(l => `- "${l.title}" (${l.type}) — R$ ${l.price || "A combinar"} — ${l.city || "?"}`).join("\n") || "Nenhum"}

## Veículos recentes:
${vehicles?.map(v => `- ${v.brand} ${v.model} ${v.year} — R$ ${v.price || "A combinar"} — ${v.mileage || "?"} km — ${v.city || "?"}`).join("\n") || "Nenhum"}

## Vagas recentes:
${jobs?.map(j => `- "${j.title}" (${j.company_name || "Empresa"}) — ${j.city || "?"} — ${j.job_type}`).join("\n") || "Nenhum"}
`;

      const postType = body.postType || "geral"; // geral | marketplace | veiculos | vagas | engajamento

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
              content: `Você é um social media manager profissional do i-tudo, uma plataforma brasileira de marketplace, vagas e veículos.

REGRAS CRÍTICAS:
- Gere EXATAMENTE 3 posts prontos para o Facebook
- Cada post deve ter tom HUMANO e AUTÊNTICO (NÃO pode parecer gerado por IA)
- Use linguagem casual brasileira, como se fosse um amigo recomendando
- Inclua emojis com moderação (2-4 por post)
- Cada post deve ter entre 3-8 linhas
- Inclua chamadas para ação naturais (ex: "Dá uma olhada!", "Corre que é grátis!", "Acessa lá")
- SEMPRE mencione que é GRÁTIS anunciar no i-tudo
- Use hashtags relevantes no final (3-5 hashtags)
- NÃO use linguagem corporativa ou robótica
- NÃO comece posts com "🚀 Novidade!" ou frases clichê de marketing
- Varie o estilo: um mais informal, um mais informativo, um mais emocional
- Mencione o link: group-biz-link.lovable.app

Tipo de post solicitado: ${postType}

Para posts "geral": misture conteúdo do marketplace, veículos e vagas
Para posts "marketplace": foque nos anúncios de produtos/serviços
Para posts "veiculos": foque nos veículos disponíveis
Para posts "vagas": foque nas vagas de emprego
Para posts "engajamento": crie posts que geram interação (perguntas, enquetes, etc.)

Retorne os posts usando a função fornecida.`,
            },
            {
              role: "user",
              content: `Gere 3 posts para Facebook do tipo "${postType}" com base neste conteúdo:\n\n${catalogContext}`,
            },
          ],
          tools: [
            {
              type: "function",
              function: {
                name: "generate_posts",
                description: "Retorna posts prontos para Facebook",
                parameters: {
                  type: "object",
                  properties: {
                    posts: {
                      type: "array",
                      items: {
                        type: "object",
                        properties: {
                          title: { type: "string", description: "Título curto do post (para referência interna)" },
                          content: { type: "string", description: "Texto completo do post pronto para colar no Facebook" },
                          hashtags: { type: "string", description: "Hashtags separadas por espaço" },
                        },
                        required: ["title", "content", "hashtags"],
                      },
                    },
                  },
                  required: ["posts"],
                },
              },
            },
          ],
          tool_choice: { type: "function", function: { name: "generate_posts" } },
        }),
      });

      if (!response.ok) {
        if (response.status === 429) {
          return new Response(JSON.stringify({ error: "Limite de requisições excedido." }), {
            status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }
        if (response.status === 402) {
          return new Response(JSON.stringify({ error: "Créditos insuficientes." }), {
            status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }
        throw new Error(`AI error: ${response.status}`);
      }

      const aiData = await response.json();
      const toolCall = aiData.choices?.[0]?.message?.tool_calls?.[0];
      if (!toolCall) throw new Error("IA não retornou posts");

      const result = JSON.parse(toolCall.function.arguments);

      return new Response(JSON.stringify({
        posts: result.posts,
        postType,
        generatedAt: new Date().toISOString(),
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (action === "improve_listing") {
      const { listingId } = body;
      if (!listingId) throw new Error("listingId é obrigatório");

      const { data: listing } = await supabase
        .from("listings")
        .select("id, title, description, type, price, city, region")
        .eq("id", listingId)
        .single();

      if (!listing) throw new Error("Anúncio não encontrado");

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
              content: `Você é um especialista em marketing de marketplace brasileiro.
Melhore o título e a descrição do anúncio para aumentar o engajamento.

REGRAS:
- Mantenha TODAS as informações originais (preço, contato, localização, detalhes)
- Torne o texto mais atrativo e persuasivo
- Use português brasileiro correto
- Mantenha um tom profissional mas amigável
- Adicione emojis relevantes se apropriado`,
            },
            {
              role: "user",
              content: `Melhore este anúncio:\nTítulo: ${listing.title}\nDescrição: ${listing.description}\nTipo: ${listing.type}\nPreço: ${listing.price || "Não informado"}\nCidade: ${listing.city || "?"}\nRegião: ${listing.region || "?"}`,
            },
          ],
          tools: [
            {
              type: "function",
              function: {
                name: "suggest_improvement",
                description: "Sugere melhorias para o anúncio",
                parameters: {
                  type: "object",
                  properties: {
                    improved_title: { type: "string", description: "Título melhorado" },
                    improved_description: { type: "string", description: "Descrição melhorada" },
                    reasoning: { type: "string", description: "Explicação das mudanças" },
                  },
                  required: ["improved_title", "improved_description", "reasoning"],
                },
              },
            },
          ],
          tool_choice: { type: "function", function: { name: "suggest_improvement" } },
        }),
      });

      if (!response.ok) throw new Error(`AI error: ${response.status}`);

      const aiData = await response.json();
      const toolCall = aiData.choices?.[0]?.message?.tool_calls?.[0];
      if (!toolCall) throw new Error("IA não retornou sugestão");

      const suggestion = JSON.parse(toolCall.function.arguments);

      return new Response(JSON.stringify({
        original: { title: listing.title, description: listing.description },
        suggestion,
        listingId: listing.id,
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (action === "apply_improvement") {
      const { listingId, title, description } = body;
      if (!listingId) throw new Error("listingId é obrigatório");

      const updates: Record<string, string> = {};
      if (title) updates.title = title;
      if (description) updates.description = description;

      const { error } = await supabase.from("listings").update(updates).eq("id", listingId);
      if (error) throw error;

      return new Response(JSON.stringify({ success: true, message: "Anúncio atualizado com sucesso!" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ error: "Ação inválida" }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("AI Marketing error:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
