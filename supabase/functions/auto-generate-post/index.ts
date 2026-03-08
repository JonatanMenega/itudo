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
    const { sourceType, sourceId } = body;

    if (!sourceType || !sourceId) {
      throw new Error("sourceType e sourceId são obrigatórios");
    }

    // Check if post already generated for this source
    const { data: existing } = await supabase
      .from("facebook_posts")
      .select("id")
      .eq("source_type", sourceType)
      .eq("source_id", sourceId)
      .limit(1);

    if (existing && existing.length > 0) {
      return new Response(JSON.stringify({ message: "Post já gerado para este item." }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Fetch source data
    let itemDescription = "";
    let itemTitle = "";
    let itemUrl = "https://group-biz-link.lovable.app";

    if (sourceType === "listing") {
      const { data } = await supabase
        .from("listings")
        .select("title, description, type, price, city, region")
        .eq("id", sourceId)
        .single();
      if (!data) throw new Error("Anúncio não encontrado");
      itemTitle = data.title;
      itemUrl = `https://group-biz-link.lovable.app/anuncio/${sourceId}`;
      itemDescription = `Anúncio: "${data.title}" (${data.type})\nDescrição: ${data.description}\nPreço: R$ ${data.price || "A combinar"}\nLocal: ${data.city || "?"}, ${data.region || "?"}`;
    } else if (sourceType === "vehicle") {
      const { data } = await supabase
        .from("vehicles")
        .select("brand, model, year, price, mileage, city, region, color, fuel_type, description")
        .eq("id", sourceId)
        .single();
      if (!data) throw new Error("Veículo não encontrado");
      itemTitle = `${data.brand} ${data.model} ${data.year}`;
      itemUrl = `https://group-biz-link.lovable.app/veiculo/${sourceId}`;
      itemDescription = `Veículo: ${data.brand} ${data.model} ${data.year}\nCor: ${data.color || "?"}\nKm: ${data.mileage || "?"}\nCombustível: ${data.fuel_type || "?"}\nPreço: R$ ${data.price || "A combinar"}\nLocal: ${data.city || "?"}, ${data.region || "?"}\nDescrição: ${data.description || ""}`;
    } else if (sourceType === "job") {
      const { data } = await supabase
        .from("job_listings")
        .select("title, description, company_name, city, region, job_type, salary_min, salary_max, benefits")
        .eq("id", sourceId)
        .single();
      if (!data) throw new Error("Vaga não encontrada");
      itemTitle = data.title;
      itemUrl = `https://group-biz-link.lovable.app/vaga/${sourceId}`;
      itemDescription = `Vaga: "${data.title}" na ${data.company_name || "empresa"}\nTipo: ${data.job_type}\nSalário: R$ ${data.salary_min || "?"} - R$ ${data.salary_max || "?"}\nLocal: ${data.city || "?"}, ${data.region || "?"}\nBenefícios: ${data.benefits || "Não informado"}\nDescrição: ${data.description}`;
    } else if (sourceType === "candidate") {
      const { data } = await supabase
        .from("job_candidates")
        .select("title, description, skills, education, city, region, experience_years")
        .eq("id", sourceId)
        .single();
      if (!data) throw new Error("Candidato não encontrado");
      itemTitle = data.title;
      itemUrl = `https://group-biz-link.lovable.app/candidato/${sourceId}`;
      itemDescription = `Talento: "${data.title}"\nHabilidades: ${data.skills?.join(", ") || "?"}\nFormação: ${data.education || "?"}\nExperiência: ${data.experience_years || 0} anos\nLocal: ${data.city || "?"}, ${data.region || "?"}\nDescrição: ${data.description}`;
    } else {
      throw new Error("sourceType inválido");
    }

    // Generate Facebook post via AI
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
            content: `Você é o social media do i-tudo, plataforma brasileira de marketplace, vagas e veículos.

Crie UM post para Facebook divulgando o item abaixo.

REGRAS:
- Tom HUMANO e AUTÊNTICO — NÃO pode parecer gerado por IA
- Linguagem casual brasileira, como um amigo recomendando
- Use 2-4 emojis com moderação
- 3-6 linhas de texto
- Chamada para ação natural (ex: "Confere lá!", "Corre que tá barato!")
- Inclua o link direto do anúncio: ${itemUrl}
- Mencione que no i-tudo é GRÁTIS para anunciar
- 3-5 hashtags relevantes no final
- NÃO comece com "🚀 Novidade!" ou clichês
- Corrija qualquer erro de ortografia do conteúdo original
- Mantenha TODAS as informações do item (preço, local, detalhes)`,
          },
          {
            role: "user",
            content: `Crie um post para Facebook sobre:\n\n${itemDescription}`,
          },
        ],
        tools: [
          {
            type: "function",
            function: {
              name: "create_post",
              description: "Cria um post para Facebook",
              parameters: {
                type: "object",
                properties: {
                  content: { type: "string", description: "Texto completo do post" },
                  hashtags: { type: "string", description: "Hashtags separadas por espaço" },
                },
                required: ["content", "hashtags"],
              },
            },
          },
        ],
        tool_choice: { type: "function", function: { name: "create_post" } },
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
    if (!toolCall) throw new Error("IA não retornou post");

    const postData = JSON.parse(toolCall.function.arguments);

    // Save to database
    const { error: insertError } = await supabase.from("facebook_posts").insert({
      source_type: sourceType,
      source_id: sourceId,
      title: itemTitle,
      content: postData.content,
      hashtags: postData.hashtags,
      status: "pending",
    });

    if (insertError) throw insertError;

    return new Response(JSON.stringify({
      success: true,
      message: "Post gerado com sucesso!",
      post: { title: itemTitle, content: postData.content, hashtags: postData.hashtags },
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Auto-generate post error:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
