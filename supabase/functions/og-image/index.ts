import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const url = new URL(req.url);
    const listingId = url.searchParams.get("id");
    const type = url.searchParams.get("type") || "listing";

    if (!listingId) {
      return new Response("Missing id parameter", { status: 400, headers: corsHeaders });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    let title = "SOG Marketplace";
    let description = "Encontre produtos e serviços do grupo SOG";
    let imageUrl = `${supabaseUrl}/storage/v1/object/public/listings/og-default.jpg`;
    let pageUrl = "";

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
        pageUrl = `/anuncio/${listingId}`;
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
        pageUrl = `/vaga/${listingId}`;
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
        pageUrl = `/candidato/${listingId}`;
      }
    }

    const baseUrl = "https://group-biz-link.lovable.app";

    const html = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title} - SOG Marketplace</title>
  <meta name="title" content="${title}">
  <meta name="description" content="${description}">
  <meta property="og:type" content="website">
  <meta property="og:url" content="${baseUrl}${pageUrl}">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${description}">
  <meta property="og:image" content="${imageUrl}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:site_name" content="SOG Marketplace">
  <meta property="twitter:card" content="summary_large_image">
  <meta property="twitter:url" content="${baseUrl}${pageUrl}">
  <meta property="twitter:title" content="${title}">
  <meta property="twitter:description" content="${description}">
  <meta property="twitter:image" content="${imageUrl}">
  <meta property="og:image:alt" content="${title}">
  <meta http-equiv="refresh" content="0;url=${baseUrl}${pageUrl}">
  <script>window.location.href = "${baseUrl}${pageUrl}";</script>
</head>
<body>
  <p>Redirecionando para ${title}...</p>
</body>
</html>`;

    return new Response(html, {
      headers: {
        ...corsHeaders,
        "Content-Type": "text/html; charset=utf-8",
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
