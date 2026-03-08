import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const BOT_USER_AGENTS = [
  "facebookexternalhit", "Facebot", "Twitterbot", "WhatsApp",
  "LinkedInBot", "TelegramBot", "Slackbot", "Discordbot",
  "Googlebot", "bingbot", "Applebot", "Pinterestbot",
];

function isBot(userAgent: string): boolean {
  return BOT_USER_AGENTS.some((bot) =>
    userAgent.toLowerCase().includes(bot.toLowerCase())
  );
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value);
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const url = new URL(req.url);
    const listingId = url.searchParams.get("id");
    const type = url.searchParams.get("type") || "listing";
    const userAgent = req.headers.get("user-agent") || "";

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);
    const baseUrl = "https://group-biz-link.lovable.app";
    const storageUrl = `${supabaseUrl}/storage/v1/object/public/promo`;

    // ===== PROMO SHARING (type=promo) =====
    const promoId = url.searchParams.get("promo");
    if (type === "promo" && promoId) {
      const promoMap: Record<string, { image: string; title: string; desc: string }> = {
        geral: {
          image: `${baseUrl}/promo/promo-geral.png`,
          title: "i-tudo — Aqui você encontra TUDO!",
          desc: "🛒 Marketplace · 🚗 Auto com vistoria cautelar · 💼 Vagas de emprego · 👥 Banco de talentos. 100% gratuito!",
        },
        anuncie: {
          image: `${baseUrl}/promo/promo-anuncie-gratis.jpg`,
          title: "Anuncie Grátis no i-tudo!",
          desc: "📱 Anuncie produtos, veículos e serviços gratuitamente. Contato direto via WhatsApp!",
        },
        auto: {
          image: `${baseUrl}/promo/promo-auto.jpg`,
          title: "i-tudo Auto — Compre com Segurança!",
          desc: "🚗 Veículos com vistoria cautelar, fotos profissionais e contato direto via WhatsApp.",
        },
        vagas: {
          image: `${baseUrl}/promo/promo-vagas.jpg`,
          title: "Vagas de Emprego no i-tudo",
          desc: "💼 Encontre oportunidades na sua região. Cadastre seu currículo grátis!",
        },
        marketplace: {
          image: `${baseUrl}/promo/promo-marketplace.jpg`,
          title: "Marketplace i-tudo — Compre e Venda!",
          desc: "🛒 Compre e venda pelo WhatsApp. 100% gratuito, sem intermediários!",
        },
        completo: {
          image: `${baseUrl}/promo/promo-completo.jpg`,
          title: "i-tudo — Tudo em um só lugar!",
          desc: "🛒 Marketplace · 🚗 Auto · 💼 Vagas · 👥 Talentos. Baixe o app grátis!",
        },
      };

      const promo = promoMap[promoId] || promoMap.geral;

      if (!isBot(userAgent)) {
        return new Response(null, {
          status: 302,
          headers: { ...corsHeaders, Location: baseUrl },
        });
      }

      const promoHtml = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <title>${escapeHtml(promo.title)}</title>
  <meta name="description" content="${escapeHtml(promo.desc)}">
  <meta property="og:type" content="website">
  <meta property="og:url" content="${baseUrl}">
  <meta property="og:title" content="${escapeHtml(promo.title)}">
  <meta property="og:description" content="${escapeHtml(promo.desc)}">
  <meta property="og:image" content="${promo.image}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:site_name" content="i-tudo">
  <meta property="og:locale" content="pt_BR">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escapeHtml(promo.title)}">
  <meta name="twitter:description" content="${escapeHtml(promo.desc)}">
  <meta name="twitter:image" content="${promo.image}">
</head>
<body>
  <h1>${escapeHtml(promo.title)}</h1>
  <p>${escapeHtml(promo.desc)}</p>
  <img src="${promo.image}" alt="${escapeHtml(promo.title)}" />
  <a href="${baseUrl}">Acessar o i-tudo</a>
</body>
</html>`;

      return new Response(promoHtml, {
        headers: { ...corsHeaders, "Content-Type": "text/html; charset=utf-8", "Cache-Control": "public, max-age=3600" },
      });
    }

    // ===== APP-LEVEL SHARING (type=app) — fallback =====
    if (type === "app") {
      const ogImageUrl = `${baseUrl}/og-image.png`;
      if (!isBot(userAgent)) {
        return new Response(null, { status: 302, headers: { ...corsHeaders, Location: baseUrl } });
      }
      const appHtml = `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8"><title>i-tudo</title>
<meta property="og:title" content="i-tudo — Aqui você encontra TUDO!">
<meta property="og:description" content="🛒 Marketplace · 🚗 Auto · 💼 Vagas · 👥 Talentos. 100% gratuito!">
<meta property="og:image" content="${ogImageUrl}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta property="og:site_name" content="i-tudo"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="${ogImageUrl}">
</head><body><a href="${baseUrl}">Acessar</a></body></html>`;
      return new Response(appHtml, { headers: { ...corsHeaders, "Content-Type": "text/html; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
    }

    // ===== ITEM-LEVEL SHARING (needs id) =====
    if (!listingId) {
      return new Response("Missing id parameter", { status: 400, headers: corsHeaders });
    }

    let pageUrl = "";
    if (type === "listing") pageUrl = `/anuncio/${listingId}`;
    else if (type === "job") pageUrl = `/vaga/${listingId}`;
    else if (type === "candidate") pageUrl = `/candidato/${listingId}`;
    else if (type === "vehicle") pageUrl = `/veiculo/${listingId}`;

    if (!isBot(userAgent)) {
      return new Response(null, {
        status: 302,
        headers: { ...corsHeaders, "Location": `${baseUrl}${pageUrl}` },
      });
    }

    let title = "i-tudo - Aqui você encontra tudo o que precisa";
    let description = "Produtos, serviços, vagas e banco de talentos em um só lugar.";
    let imageUrl = `${baseUrl}/og-image.png`;
    let extraInfo = "";
    const allImages: string[] = [];

    if (type === "listing") {
      const { data: listing } = await supabase
        .from("listings")
        .select(`*, images:listing_images(*), category:categories(*)`)
        .eq("id", listingId)
        .single();
      
      let profileName = "";
      if (listing?.user_id) {
        const { data: prof } = await supabase
          .from("profiles")
          .select("name")
          .eq("user_id", listing.user_id)
          .single();
        if (prof) profileName = prof.name;
      }

      if (listing) {
        title = listing.title;
        description = listing.description || "";
        
        // Get all images
        const sortedImages = (listing.images || []).sort((a: any, b: any) => 
          (b.is_primary ? 1 : 0) - (a.is_primary ? 1 : 0)
        );
        
        if (sortedImages.length > 0) {
          imageUrl = sortedImages[0].url;
          sortedImages.forEach((img: any) => allImages.push(img.url));
        }

        const parts: string[] = [];
        if (listing.type === "produto") parts.push("📦 Produto");
        else parts.push("🔧 Serviço");
        if (listing.category?.name) parts.push(`📂 ${listing.category.name}`);
        if (listing.price) parts.push(`💰 ${formatCurrency(listing.price)}`);
        if (listing.city || listing.region) {
          parts.push(`📍 ${[listing.city, listing.region].filter(Boolean).join(", ")}`);
        }
        if (profileName) parts.push(`👤 ${profileName}`);
        extraInfo = parts.join(" | ");
      }
    } else if (type === "job") {
      const { data: job } = await supabase
        .from("job_listings")
        .select("*")
        .eq("id", listingId)
        .single();

      if (job) {
        title = `💼 Vaga: ${job.title}`;
        description = job.description || "";
        
        const parts: string[] = [];
        if (job.company_name) parts.push(`🏢 ${job.company_name}`);
        if (job.job_type) {
          const typeMap: Record<string, string> = {
            "full-time": "Tempo integral",
            "part-time": "Meio período",
            "contract": "Contrato",
            "freelance": "Freelance",
            "internship": "Estágio",
          };
          parts.push(`📋 ${typeMap[job.job_type] || job.job_type}`);
        }
        if (job.city || job.region) {
          parts.push(`📍 ${[job.city, job.region].filter(Boolean).join(", ")}`);
        }
        if (job.salary_min || job.salary_max) {
          const salary = job.salary_min && job.salary_max
            ? `${formatCurrency(job.salary_min)} - ${formatCurrency(job.salary_max)}`
            : formatCurrency(job.salary_min || job.salary_max);
          parts.push(`💰 ${salary}`);
        }
        if (job.requirements) parts.push(`📝 Requisitos: ${job.requirements.slice(0, 100)}`);
        if (job.benefits) parts.push(`🎁 Benefícios: ${job.benefits.slice(0, 100)}`);
        extraInfo = parts.join(" | ");
      }
    } else if (type === "candidate") {
      const { data: candidate } = await supabase
        .from("job_candidates")
        .select("*")
        .eq("id", listingId)
        .single();

      if (candidate) {
        title = `👤 ${candidate.title}`;
        description = candidate.description || "";
        
        // Use candidate photo as OG image
        if (candidate.photo_url) {
          imageUrl = candidate.photo_url;
          allImages.push(candidate.photo_url);
        }
        
        const parts: string[] = [];
        if (candidate.city || candidate.region) {
          parts.push(`📍 ${[candidate.city, candidate.region].filter(Boolean).join(", ")}`);
        }
        if (candidate.experience_years) parts.push(`🏆 ${candidate.experience_years} anos de experiência`);
        if (candidate.education) parts.push(`🎓 ${candidate.education}`);
        if (candidate.skills?.length) parts.push(`🛠️ ${candidate.skills.slice(0, 5).join(", ")}`);
        if (candidate.salary_expectation) parts.push(`💰 ${formatCurrency(candidate.salary_expectation)}`);
        const availMap: Record<string, string> = {
          immediate: "Imediata",
          "15days": "15 dias",
          "30days": "30 dias",
          negotiable: "Negociável",
        };
        if (candidate.availability) parts.push(`⏰ Disponibilidade: ${availMap[candidate.availability] || candidate.availability}`);
        extraInfo = parts.join(" | ");
      }
    } else if (type === "vehicle") {
      const { data: vehicle } = await supabase
        .from("vehicles")
        .select(`*, images:vehicle_images(*)`)
        .eq("id", listingId)
        .single();

      let profileName = "";
      if (vehicle?.user_id) {
        const { data: prof } = await supabase
          .from("profiles")
          .select("name")
          .eq("user_id", vehicle.user_id)
          .single();
        if (prof) profileName = prof.name;
      }

      if (vehicle) {
        title = `🚗 ${vehicle.brand} ${vehicle.model} ${vehicle.year}`;
        description = vehicle.description || `${vehicle.brand} ${vehicle.model} ${vehicle.year}`;

        const sortedImages = (vehicle.images || []).sort((a: any, b: any) =>
          (b.is_primary ? 1 : 0) - (a.is_primary ? 1 : 0)
        );

        if (sortedImages.length > 0) {
          imageUrl = sortedImages[0].url;
          sortedImages.forEach((img: any) => allImages.push(img.url));
        }

        const parts: string[] = [];
        if (vehicle.price) parts.push(`💰 ${formatCurrency(vehicle.price)}`);
        if (vehicle.mileage) parts.push(`📏 ${vehicle.mileage.toLocaleString("pt-BR")} km`);
        if (vehicle.fuel_type) parts.push(`⛽ ${vehicle.fuel_type}`);
        if (vehicle.transmission) parts.push(`⚙️ ${vehicle.transmission}`);
        if (vehicle.color) parts.push(`🎨 ${vehicle.color}`);
        if (vehicle.city || vehicle.region) {
          parts.push(`📍 ${[vehicle.city, vehicle.region].filter(Boolean).join(", ")}`);
        }
        if (profileName) parts.push(`👤 ${profileName}`);
        extraInfo = parts.join(" | ");
      }
    }

    const safeTitle = escapeHtml(title);
    const safeDesc = escapeHtml(description.slice(0, 500));
    const safeExtra = escapeHtml(extraInfo);
    // Facebook requires og:description up to 300 chars for full display
    const ogDesc = escapeHtml(
      (extraInfo ? extraInfo + "\n\n" : "") + description.slice(0, 300)
    );

    // Build additional og:image tags for multiple images
    const additionalImageTags = allImages.slice(1).map(
      (img) => `  <meta property="og:image" content="${escapeHtml(img)}">`
    ).join("\n");

    const html = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${safeTitle} - iTudo</title>
  <meta name="title" content="${safeTitle} - iTudo">
  <meta name="description" content="${ogDesc}">
  <meta property="og:type" content="website">
  <meta property="og:url" content="${baseUrl}${pageUrl}">
  <meta property="og:title" content="${safeTitle}">
  <meta property="og:description" content="${ogDesc}">
  <meta property="og:image" content="${imageUrl}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
${additionalImageTags}
  <meta property="og:site_name" content="iTudo">
  <meta property="og:locale" content="pt_BR">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:url" content="${baseUrl}${pageUrl}">
  <meta name="twitter:title" content="${safeTitle}">
  <meta name="twitter:description" content="${ogDesc}">
  <meta name="twitter:image" content="${imageUrl}">
  <meta property="og:image:alt" content="${safeTitle}">
</head>
<body style="font-family:sans-serif;max-width:800px;margin:0 auto;padding:20px;">
  <h1 style="font-size:28px;margin-bottom:10px;">${safeTitle}</h1>
  ${safeExtra ? `<p style="font-size:16px;color:#555;margin-bottom:16px;">${safeExtra}</p>` : ""}
  <img src="${imageUrl}" alt="${safeTitle}" style="width:100%;max-width:800px;height:auto;border-radius:8px;margin-bottom:16px;" />
  ${allImages.slice(1).map((img) => `<img src="${escapeHtml(img)}" alt="${safeTitle}" style="width:48%;max-width:390px;height:auto;border-radius:8px;margin:4px;display:inline-block;" />`).join("\n  ")}
  <p style="font-size:16px;line-height:1.6;white-space:pre-wrap;">${safeDesc}</p>
  <a href="${baseUrl}${pageUrl}" style="display:inline-block;padding:12px 24px;background:#2563eb;color:#fff;text-decoration:none;border-radius:8px;margin-top:16px;font-size:16px;">Ver no iTudo</a>
</body>
</html>`;

    return new Response(html, {
      headers: {
        ...corsHeaders,
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "public, max-age=3600",
      },
    });
  } catch (error) {
    console.error("Error:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
