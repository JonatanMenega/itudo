import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

// Bot/crawler user agents that read OG tags
const BOT_USER_AGENTS = [
  "facebookexternalhit",
  "Facebot",
  "Twitterbot",
  "WhatsApp",
  "LinkedInBot",
  "TelegramBot",
  "Slackbot",
  "Discordbot",
  "Googlebot",
  "bingbot",
  "Applebot",
  "Pinterestbot",
];

function isBot(userAgent: string): boolean {
  return BOT_USER_AGENTS.some((bot) =>
    userAgent.toLowerCase().includes(bot.toLowerCase())
  );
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

    if (!listingId) {
      return new Response("Missing id parameter", { status: 400, headers: corsHeaders });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);
    const baseUrl = "https://group-biz-link.lovable.app";

    // Build the page URL for redirect
    let pageUrl = "";
    if (type === "listing") pageUrl = `/anuncio/${listingId}`;
    else if (type === "job") pageUrl = `/vaga/${listingId}`;
    else if (type === "candidate") pageUrl = `/candidato/${listingId}`;

    // If NOT a bot, redirect immediately to the app page
    if (!isBot(userAgent)) {
      return new Response(null, {
        status: 302,
        headers: {
          ...corsHeaders,
          "Location": `${baseUrl}${pageUrl}`,
        },
      });
    }

    // For bots/crawlers: fetch data and return HTML with OG meta tags (NO redirect)
    let title = "SOG Marketplace";
    let description = "Encontre produtos e serviços do grupo SOG";
    let imageUrl = `${baseUrl}/placeholder.svg`;

    if (type === "listing") {
      const { data: listing } = await supabase
        .from("listings")
        .select(`*, images:listing_images(*)`)
        .eq("id", listingId)
        .single();

      if (listing) {
        title = listing.title;
        description = listing.description?.slice(0, 160) || "";
        const primaryImage = listing.images?.find((img: any) => img.is_primary) || listing.images?.[0];
        if (primaryImage) {
          imageUrl = primaryImage.url;
        }
      }
    } else if (type === "job") {
      const { data: job } = await supabase
        .from("job_listings")
        .select("*")
        .eq("id", listingId)
        .single();

      if (job) {
        title = `Vaga: ${job.title}`;
        description = job.description?.slice(0, 160) || "";
      }
    } else if (type === "candidate") {
      const { data: candidate } = await supabase
        .from("job_candidates")
        .select("*")
        .eq("id", listingId)
        .single();

      if (candidate) {
        title = candidate.title;
        description = candidate.description?.slice(0, 160) || "";
      }
    }

    // Return static HTML with OG tags for crawlers - NO redirect
    const html = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title} - SOG Marketplace</title>
  <meta name="title" content="${title}">
  <meta name="description" content="${description}">
  <meta property="og:type" content="product">
  <meta property="og:url" content="${baseUrl}${pageUrl}">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${description}">
  <meta property="og:image" content="${imageUrl}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:site_name" content="SOG Marketplace">
  <meta property="og:locale" content="pt_BR">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:url" content="${baseUrl}${pageUrl}">
  <meta name="twitter:title" content="${title}">
  <meta name="twitter:description" content="${description}">
  <meta name="twitter:image" content="${imageUrl}">
  <meta property="og:image:alt" content="${title}">
</head>
<body>
  <h1>${title}</h1>
  <p>${description}</p>
  <img src="${imageUrl}" alt="${title}" />
  <a href="${baseUrl}${pageUrl}">Ver no SOG Marketplace</a>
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
