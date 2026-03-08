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

    const systemPrompt = `Você é um especialista em análise de documentos de pesquisa cautelar veicular no Brasil. 
Sua tarefa é analisar o comprovante de pesquisa cautelar enviado pelo usuário e determinar se o veículo está APROVADO (sem restrições) ou REPROVADO (com restrições/embaraços).

Analise o documento procurando por:
- Indicações de "NADA CONSTA", "SEM RESTRIÇÕES", "LIVRE DE EMBARAÇOS" → APROVADO
- Indicações de restrições, multas graves, recall pendente, roubo/furto, alienação fiduciária, bloqueio judicial → REPROVADO
- Se o documento não parecer ser uma pesquisa cautelar válida → REPROVADO com motivo "Documento não reconhecido como pesquisa cautelar"

IMPORTANTE: Responda APENAS com um JSON válido no seguinte formato, sem nenhum texto adicional:
{"approved": true/false, "reason": "motivo breve", "details": "detalhes da análise"}`;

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
        text: "Analise este comprovante de pesquisa cautelar veicular. O veículo está livre de restrições e embaraços? Responda APENAS com JSON.",
      });
    } else {
      // For PDF, we can only analyze the file name and ask for re-upload as image
      userContent.push({
        type: "text",
        text: `O usuário enviou um arquivo chamado "${fileName || 'documento.pdf'}". Como é um PDF, não consigo visualizar o conteúdo diretamente. Considere este documento como não analisável e retorne: {"approved": false, "reason": "Envie um print/screenshot da pesquisa cautelar em formato de imagem (JPG, PNG) para que a IA possa analisar o conteúdo.", "details": "PDFs não podem ser analisados visualmente pela IA. Por favor, tire um print do resultado da pesquisa cautelar e envie como imagem."}`,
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

    // Parse JSON from response (handle markdown code blocks)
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
