const { createClient } = require('@supabase/supabase-js')

function normalizeEmail(value) {
  return String(value ?? '').trim().toLowerCase()
}

function isValidEmail(email) {
  if (email.length < 3 || email.length > 320) return false
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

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
  if (request.method === 'OPTIONS') {
    return response.status(204).send('')
  }

  if (request.method !== 'POST') {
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

  let body = null
  try {
    body = request.body
  } catch {
    return response.status(400).json({ ok: false, error: 'Invalid JSON body.' })
  }

  const email = normalizeEmail(body?.email)
  if (!isValidEmail(email)) {
    return response
      .status(400)
      .json({ ok: false, error: 'Please enter a valid email.' })
  }

  const supabase = getSupabaseClient()

  try {
    let alreadyOnList = false

    const { error: insertError } = await supabase.from(table).insert({ email })

    if (insertError) {
      if (insertError.code === '23505') {
        alreadyOnList = true
      } else {
        throw insertError
      }
    }

    const { count, error: countError } = await supabase
      .from(table)
      .select('id', { count: 'exact', head: true })

    if (countError) throw countError

    return response
      .status(alreadyOnList ? 200 : 201)
      .json({ ok: true, alreadyOnList, count: count ?? 0 })
  } catch (err) {
    return response.status(500).json({
      ok: false,
      error: 'Failed to join waitlist.',
      details:
        process.env.NODE_ENV === 'production'
          ? undefined
          : err?.message || String(err),
    })
  }
}
