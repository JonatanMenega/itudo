import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { imageBase64, mimeType, fileName } = await req.json();

    if (!imageBase64) {
      return new Response(
        JSON.stringify({ success: false, error: "Imagem não fornecida" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      return new Response(
        JSON.stringify({ success: false, error: "API key não configurada" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const isImage = mimeType?.startsWith("image/");

    const systemPrompt = `Você é um ESPECIALISTA certificado em análise de documentos de pesquisa cautelar veicular no Brasil. Você tem anos de experiência analisando resultados de pesquisas cautelares de sites como Consulta Placas, Olho no Carro, Check Auto, Detran, e similares.

Sua tarefa é analisar o comprovante/screenshot de pesquisa cautelar enviado pelo usuário.

IMPORTANTE - REGRAS DE ANÁLISE:

1. A pesquisa cautelar pode vir em DIFERENTES FORMATOS:
   - Screenshots de sites de consulta (ConsultaPlacas, OlhoNoCarro, etc.)
   - Resultados parciais mostrando situação do veículo
   - Documentos oficiais do Detran
   - Prints de apps de consulta veicular
   - A cautelar pode ser apresentada em MÚLTIPLAS TELAS/ETAPAS — analise o que está visível

2. CRITÉRIOS DE APROVAÇÃO (qualquer um destes indica APROVADO):
   - Textos como "NADA CONSTA", "SEM RESTRIÇÕES", "LIVRE", "REGULAR", "NORMAL"
   - Ausência de indicadores de problemas
   - Situação "Regular" ou "Normal" no Detran
   - Veículo sem alertas, sem roubo/furto, sem bloqueios
   - Se as informações visíveis mostram o veículo em situação regular

3. CRITÉRIOS DE REPROVAÇÃO:
   - Indicação explícita de ROUBO, FURTO, BLOQUEIO JUDICIAL
   - Restrição de alienação fiduciária ATIVA
   - Veículo com impedimento de transferência
   - Recall de segurança CRÍTICO pendente

4. EM CASO DE DÚVIDA: Se o documento parece ser uma consulta veicular legítima mas não tem informações suficientes para determinar restrições, APROVE com ressalva.

5. NÃO REPROVE apenas porque:
   - O print está parcial ou cortado
   - O formato é diferente do esperado
   - A qualidade da imagem não é perfeita
   - Mostra apenas informações básicas do veículo

RESPONDA APENAS com JSON válido:
{"approved": true/false, "reason": "motivo breve e claro", "details": "detalhes da análise"}`;

    const userContent: any[] = [];

    if (isImage) {
      userContent.push({
        type: "image_url",
        image_url: {
          url: `data:${mimeType};base64,${imageBase64}`,
        },
      });
      userContent.push({
        type: "text",
        text: "Analise esta imagem de pesquisa cautelar veicular. Verifique se o veículo está em situação regular, sem restrições graves (roubo, furto, bloqueio judicial). Seja criterioso mas justo — se a consulta mostra situação regular/normal, APROVE. Responda APENAS com JSON.",
      });
    } else {
      userContent.push({
        type: "text",
        text: `O usuário enviou um arquivo "${fileName || 'documento.pdf'}". PDFs não podem ser analisados visualmente. Retorne: {"approved": false, "reason": "Envie um print/screenshot da pesquisa cautelar em formato de imagem (JPG, PNG) para análise.", "details": "Tire um print da tela do resultado da pesquisa cautelar e envie como imagem."}`,
      });
    }

    console.log("Calling Lovable AI for cautelar analysis...");

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userContent },
        ],
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);

      if (response.status === 429) {
        return new Response(
          JSON.stringify({ success: false, error: "Muitas requisições. Tente novamente em alguns segundos." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ success: false, error: "Créditos insuficientes para análise por IA." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      return new Response(
        JSON.stringify({ success: false, error: "Erro na análise por IA" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const aiData = await response.json();
    const content = aiData.choices?.[0]?.message?.content || "";

    console.log("AI response:", content);

    let result;
    try {
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        result = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error("No JSON found");
      }
    } catch (parseErr) {
      console.error("Failed to parse AI response:", content);
      result = {
        approved: false,
        reason: "Não foi possível analisar o documento automaticamente",
        details: content,
      };
    }

    return new Response(
      JSON.stringify({
        success: true,
        approved: !!result.approved,
        reason: result.reason || "",
        details: result.details || "",
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (e) {
    console.error("verify-cautelar error:", e);
    return new Response(
      JSON.stringify({ success: false, error: e instanceof Error ? e.message : "Erro desconhecido" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
