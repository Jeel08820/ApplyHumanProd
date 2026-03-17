const { createClient } = require('@supabase/supabase-js')

function getSupabaseConfig() {
  const url = String(process.env.SUPABASE_URL || '').trim()
  const key = String(
    process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY || '',
  ).trim()
  const table = String(process.env.WAITLIST_TABLE || 'waitlist').trim()

  return { url, key, table }
}

let supabaseClient = null
let supabaseClientKey = ''
let supabaseClientUrl = ''

function getSupabaseClient() {
  const { url, key } = getSupabaseConfig()
  if (!url || !key) return null

  if (supabaseClient && supabaseClientKey === key && supabaseClientUrl === url) {
    return supabaseClient
  }

  supabaseClientUrl = url
  supabaseClientKey = key
  supabaseClient = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  })

  return supabaseClient
}

module.exports = async (request, response) => {
  if (request.method !== 'GET') {
    return response.status(405).json({ ok: false, error: 'Method not allowed.' })
  }

  const { url, key, table } = getSupabaseConfig()
  if (!url || !key) {
    return response.status(500).json({
      ok: false,
      error:
        'Missing server configuration. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY (or SUPABASE_ANON_KEY) on Vercel.',
    })
  }

  const supabase = getSupabaseClient()

  try {
    const { count, error } = await supabase
      .from(table)
      .select('id', { count: 'exact', head: true })

    if (error) throw error

    return response.status(200).json({ ok: true, count: count ?? 0 })
  } catch (err) {
    return response.status(500).json({
      ok: false,
      error: 'Failed to read waitlist.',
      details:
        process.env.NODE_ENV === 'production'
          ? undefined
          : err?.message || String(err),
    })
  }
}
