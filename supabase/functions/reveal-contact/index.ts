import { createClient } from 'npm:@supabase/supabase-js@2'
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors'

const SOURCES: Record<string, { table: string; ownerColumn: string }> = {
  listing: { table: 'listings', ownerColumn: 'user_id' },
  vehicle: { table: 'vehicles', ownerColumn: 'user_id' },
  job: { table: 'job_listings', ownerColumn: 'user_id' },
  candidate: { table: 'job_candidates', ownerColumn: 'user_id' },
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })

  try {
    const authHeader = req.headers.get('Authorization') ?? ''
    const token = authHeader.replace('Bearer ', '').trim()
    if (!token) return json({ error: 'Faça login para ver o contato.' }, 401)

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const anonKey = Deno.env.get('SUPABASE_ANON_KEY')!
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!

    const authClient = createClient(supabaseUrl, anonKey)
    const { data: userData, error: userError } = await authClient.auth.getUser(token)
    if (userError || !userData?.user) {
      return json({ error: 'Sessão inválida. Faça login novamente.' }, 401)
    }
    const requester = userData.user

    const body = await req.json().catch(() => ({}))
    const sourceType = String(body?.sourceType ?? '')
    const sourceId = String(body?.sourceId ?? '')

    const source = SOURCES[sourceType]
    if (!source || !UUID_RE.test(sourceId)) {
      return json({ error: 'Requisição inválida.' }, 400)
    }

    const admin = createClient(supabaseUrl, serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    })

    const { data: record, error: recordError } = await admin
      .from(source.table)
      .select(`id, ${source.ownerColumn}`)
      .eq('id', sourceId)
      .maybeSingle()

    if (recordError) throw recordError
    if (!record) return json({ error: 'Anúncio não encontrado.' }, 404)

    const ownerId = (record as Record<string, string>)[source.ownerColumn]

    const { data: profile, error: profileError } = await admin
      .from('profiles')
      .select('name, whatsapp, city, region')
      .eq('user_id', ownerId)
      .maybeSingle()

    if (profileError) throw profileError
    if (!profile?.whatsapp) {
      return json({ error: 'Este anunciante não possui WhatsApp cadastrado.' }, 404)
    }

    // Registra o lead (não bloqueia a resposta em caso de falha de log)
    if (requester.id !== ownerId) {
      const { error: revealError } = await admin.from('contact_reveals').insert({
        requester_id: requester.id,
        owner_id: ownerId,
        source_type: sourceType,
        source_id: sourceId,
      })
      if (revealError) console.error('contact_reveals insert error', revealError)
    }

    return json({
      name: profile.name,
      whatsapp: profile.whatsapp,
      city: profile.city,
      region: profile.region,
    })
  } catch (error) {
    console.error('reveal-contact error', error)
    return json({ error: 'Não foi possível obter o contato agora.' }, 500)
  }
})
