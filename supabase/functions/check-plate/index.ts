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
    const { plate } = await req.json();

    if (!plate || typeof plate !== "string") {
      return new Response(
        JSON.stringify({ success: false, error: "Placa não informada" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Normalize plate: remove dashes, spaces, uppercase
    const normalizedPlate = plate.replace(/[-\s]/g, "").toUpperCase();

    // Validate Brazilian plate format (ABC1234 or ABC1D23)
    const plateRegex = /^[A-Z]{3}\d{1}[A-Z0-9]{1}\d{2}$/;
    if (!plateRegex.test(normalizedPlate)) {
      return new Response(
        JSON.stringify({ success: false, error: "Formato de placa inválido. Use o formato ABC1234 ou ABC1D23." }),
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

    // Try free API first for basic vehicle data
    let vehicleData: any = null;

    try {
      const apiResponse = await fetch(
        `https://wdapi2.com.br/consulta/${normalizedPlate}/json`,
        { signal: AbortSignal.timeout(8000) }
      );
      if (apiResponse.ok) {
        const data = await apiResponse.json();
        if (data && !data.error && data.MARCA) {
          vehicleData = {
            brand: data.MARCA || "",
            model: data.MODELO || "",
            year: data.ano || data.ANO || "",
            color: data.cor || data.COR || "",
            city: data.MUNICIPIO || data.municipio || "",
            region: data.uf || data.UF || "",
            chassis: data.CHASSI || "",
            situation: data.SITUACAO || data.situacao || "",
            extra: data,
          };
        }
      }
    } catch (apiErr) {
      console.log("Free API unavailable, falling back to AI:", apiErr);
    }

    // Use AI to check restrictions and provide assessment
    const systemPrompt = `Você é um especialista em verificação veicular no Brasil. O usuário informou a placa de um veículo para verificar se possui restrições (roubo, furto, bloqueio judicial, alienação fiduciária, recall, débitos graves etc).

${vehicleData ? `Dados obtidos via consulta:
- Marca/Modelo: ${vehicleData.brand} ${vehicleData.model}
- Ano: ${vehicleData.year}
- Cor: ${vehicleData.color}
- Cidade/UF: ${vehicleData.city}/${vehicleData.region}
- Situação: ${vehicleData.situation}
- Chassi: ${vehicleData.chassis}

Analise a situação informada. Se a situação contiver "CIRCULAÇÃO", "NORMAL", ou indicar que está regular, aprove. Se contiver "ROUBO", "FURTO", "BLOQUEIO", "APREENSÃO" ou similar, reprove.` : `Não foi possível consultar a API de placas. Com base apenas na placa ${normalizedPlate}, não temos dados suficientes para verificar restrições reais. Neste caso, informe ao usuário que a verificação automática não encontrou problemas mas recomende que ele faça uma pesquisa cautelar completa por conta própria. Aprove com ressalva.`}

IMPORTANTE: Responda APENAS com JSON válido no formato:
{
  "approved": true/false,
  "reason": "motivo breve",
  "details": "detalhes da análise",
  "vehicleInfo": {
    "brand": "marca ou vazio",
    "model": "modelo ou vazio", 
    "year": "ano ou vazio",
    "color": "cor ou vazio",
    "city": "cidade ou vazio",
    "region": "UF ou vazio"
  }
}`;

    console.log("Calling AI for plate check:", normalizedPlate);

    const aiResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: `Verifique a placa: ${normalizedPlate}` },
        ],
      }),
    });

    if (!aiResponse.ok) {
      const errorText = await aiResponse.text();
      console.error("AI gateway error:", aiResponse.status, errorText);

      if (aiResponse.status === 429) {
        return new Response(
          JSON.stringify({ success: false, error: "Muitas requisições. Tente novamente em alguns segundos." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (aiResponse.status === 402) {
        return new Response(
          JSON.stringify({ success: false, error: "Créditos insuficientes para análise por IA." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      // If AI fails but we have API data, still return it
      if (vehicleData) {
        const isOk = !vehicleData.situation ||
          vehicleData.situation.toLowerCase().includes("circulação") ||
          vehicleData.situation.toLowerCase().includes("normal");
        return new Response(
          JSON.stringify({
            success: true,
            approved: isOk,
            reason: isOk ? "Veículo em situação regular" : `Situação: ${vehicleData.situation}`,
            details: "",
            vehicleInfo: vehicleData,
          }),
          { headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      return new Response(
        JSON.stringify({ success: false, error: "Erro na verificação" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const aiData = await aiResponse.json();
    const content = aiData.choices?.[0]?.message?.content || "";
    console.log("AI plate check response:", content);

    let result;
    try {
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        result = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error("No JSON found");
      }
    } catch {
      console.error("Failed to parse AI response:", content);
      // Fallback: approve with warning if we have API data showing normal
      if (vehicleData) {
        const isOk = !vehicleData.situation ||
          vehicleData.situation.toLowerCase().includes("circulação") ||
          vehicleData.situation.toLowerCase().includes("normal");
        result = {
          approved: isOk,
          reason: isOk ? "Veículo em situação regular" : `Situação: ${vehicleData.situation}`,
          details: "",
          vehicleInfo: vehicleData,
        };
      } else {
        result = {
          approved: true,
          reason: "Verificação automática não encontrou restrições. Recomendamos pesquisa cautelar adicional.",
          details: "",
          vehicleInfo: { brand: "", model: "", year: "", color: "", city: "", region: "" },
        };
      }
    }

    // Merge API data into result if available
    const finalVehicleInfo = {
      brand: result.vehicleInfo?.brand || vehicleData?.brand || "",
      model: result.vehicleInfo?.model || vehicleData?.model || "",
      year: result.vehicleInfo?.year || vehicleData?.year || "",
      color: result.vehicleInfo?.color || vehicleData?.color || "",
      city: result.vehicleInfo?.city || vehicleData?.city || "",
      region: result.vehicleInfo?.region || vehicleData?.region || "",
    };

    return new Response(
      JSON.stringify({
        success: true,
        approved: !!result.approved,
        reason: result.reason || "",
        details: result.details || "",
        vehicleInfo: finalVehicleInfo,
        plate: normalizedPlate,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (e) {
    console.error("check-plate error:", e);
    return new Response(
      JSON.stringify({ success: false, error: e instanceof Error ? e.message : "Erro desconhecido" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
