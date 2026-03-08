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

    // Get active listings that haven't been spell-checked recently
    const { data: listings, error: listErr } = await supabase
      .from("listings")
      .select("id, title, description")
      .eq("status", "active")
      .order("updated_at", { ascending: true })
      .limit(20);

    if (listErr) throw listErr;
    if (!listings || listings.length === 0) {
      return new Response(JSON.stringify({ message: "Nenhum anúncio para corrigir.", fixed: 0 }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Also get active vehicles
    const { data: vehicles } = await supabase
      .from("vehicles")
      .select("id, description")
      .eq("status", "active")
      .not("description", "is", null)
      .order("updated_at", { ascending: true })
      .limit(10);

    // Also get active job listings
    const { data: jobs } = await supabase
      .from("job_listings")
      .select("id, title, description, requirements, benefits")
      .eq("status", "active")
      .order("updated_at", { ascending: true })
      .limit(10);

    const itemsPayload = JSON.stringify({
      listings: listings.map(l => ({ id: l.id, title: l.title, description: l.description })),
      vehicles: (vehicles || []).map(v => ({ id: v.id, description: v.description })),
      jobs: (jobs || []).map(j => ({ id: j.id, title: j.title, description: j.description, requirements: j.requirements, benefits: j.benefits })),
    });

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
            content: `Você é um corretor ortográfico profissional de português brasileiro.
Sua tarefa é APENAS corrigir erros de ortografia, gramática e acentuação nos textos fornecidos.

REGRAS IMPORTANTES:
- NÃO altere o significado ou as informações do texto
- NÃO adicione ou remova conteúdo
- NÃO mude o estilo ou tom do texto
- APENAS corrija erros ortográficos, gramaticais e de acentuação
- Se o texto não tem erros, retorne null para aquele campo
- Mantenha emojis, links e formatação originais`,
          },
          {
            role: "user",
            content: `Corrija os erros de ortografia nos textos abaixo. Retorne APENAS as correções necessárias.\n\n${itemsPayload}`,
          },
        ],
        tools: [
          {
            type: "function",
            function: {
              name: "apply_corrections",
              description: "Aplica as correções ortográficas aos anúncios, veículos e vagas.",
              parameters: {
                type: "object",
                properties: {
                  listings: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        id: { type: "string" },
                        title: { type: "string", description: "Título corrigido ou null se não precisa correção" },
                        description: { type: "string", description: "Descrição corrigida ou null se não precisa correção" },
                      },
                      required: ["id"],
                    },
                  },
                  vehicles: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        id: { type: "string" },
                        description: { type: "string", description: "Descrição corrigida ou null" },
                      },
                      required: ["id"],
                    },
                  },
                  jobs: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        id: { type: "string" },
                        title: { type: "string" },
                        description: { type: "string" },
                        requirements: { type: "string" },
                        benefits: { type: "string" },
                      },
                      required: ["id"],
                    },
                  },
                },
                required: ["listings", "vehicles", "jobs"],
              },
            },
          },
        ],
        tool_choice: { type: "function", function: { name: "apply_corrections" } },
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error("AI error:", response.status, errText);
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Limite de requisições excedido." }), {
          status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      throw new Error(`AI error: ${response.status}`);
    }

    const aiData = await response.json();
    const toolCall = aiData.choices?.[0]?.message?.tool_calls?.[0];
    if (!toolCall) {
      return new Response(JSON.stringify({ message: "IA não retornou correções.", fixed: 0 }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const corrections = JSON.parse(toolCall.function.arguments);
    let fixedCount = 0;
    const details: string[] = [];

    // Apply listing corrections
    for (const item of corrections.listings || []) {
      const updates: Record<string, string> = {};
      if (item.title) updates.title = item.title;
      if (item.description) updates.description = item.description;
      if (Object.keys(updates).length > 0) {
        const { error } = await supabase.from("listings").update(updates).eq("id", item.id);
        if (!error) {
          fixedCount++;
          details.push(`Anúncio ${item.id.slice(0, 8)}: ${Object.keys(updates).join(", ")}`);
        }
      }
    }

    // Apply vehicle corrections
    for (const item of corrections.vehicles || []) {
      if (item.description) {
        const { error } = await supabase.from("vehicles").update({ description: item.description }).eq("id", item.id);
        if (!error) {
          fixedCount++;
          details.push(`Veículo ${item.id.slice(0, 8)}: descrição`);
        }
      }
    }

    // Apply job corrections
    for (const item of corrections.jobs || []) {
      const updates: Record<string, string> = {};
      if (item.title) updates.title = item.title;
      if (item.description) updates.description = item.description;
      if (item.requirements) updates.requirements = item.requirements;
      if (item.benefits) updates.benefits = item.benefits;
      if (Object.keys(updates).length > 0) {
        const { error } = await supabase.from("job_listings").update(updates).eq("id", item.id);
        if (!error) {
          fixedCount++;
          details.push(`Vaga ${item.id.slice(0, 8)}: ${Object.keys(updates).join(", ")}`);
        }
      }
    }

    return new Response(JSON.stringify({
      message: fixedCount > 0
        ? `✅ ${fixedCount} item(ns) corrigido(s) com sucesso!`
        : "✅ Nenhum erro ortográfico encontrado.",
      fixed: fixedCount,
      details,
      scanned: {
        listings: listings.length,
        vehicles: (vehicles || []).length,
        jobs: (jobs || []).length,
      },
      timestamp: new Date().toISOString(),
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Fix spelling error:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
