// Supabase Edge Function: Server-side Turnstile verification + quiz submission
// Deploy with: supabase functions deploy submit-quiz
// Required secrets: TURNSTILE_SECRET_KEY (optional until Turnstile is enabled)
// Note: SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are provided automatically by Supabase Edge Runtime.

// @ts-expect-error Deno runtime import
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface SubmissionBody {
  visitorName?: string
  answers?: Record<string, number>
  openEndedResponse?: string
  turnstileToken?: string
}

// @ts-expect-error Deno global
Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  try {
    const body = (await req.json()) as SubmissionBody
    const visitorName = (body.visitorName ?? '').trim()
    const openEndedResponse = (body.openEndedResponse ?? '').trim()
    const answers = body.answers ?? {}

    if (!visitorName || visitorName.length > 60) {
      return new Response(JSON.stringify({ error: 'Invalid visitor name' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    if (openEndedResponse.length > 2000) {
      return new Response(JSON.stringify({ error: 'Response exceeds maximum length' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    // @ts-expect-error Deno global
    const turnstileSecret = Deno.env.get('TURNSTILE_SECRET_KEY')
    if (turnstileSecret) {
      if (!body.turnstileToken) {
        return new Response(JSON.stringify({ error: 'Verification token required' }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
      }

      const verifyRes = await fetch(
        'https://challenges.cloudflare.com/turnstile/v0/siteverify',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: new URLSearchParams({
            secret: turnstileSecret,
            response: body.turnstileToken,
          }),
        }
      )

      const verifyData = (await verifyRes.json()) as { success?: boolean }
      if (!verifyData.success) {
        return new Response(JSON.stringify({ error: 'Bot verification failed' }), {
          status: 403,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
      }
    }

    // @ts-expect-error Deno global
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    // @ts-expect-error Deno global
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey)

    const { error } = await supabaseAdmin.from('quiz_submissions').insert({
      visitor_name: visitorName,
      answers,
      open_ended_response: openEndedResponse,
      is_completed: true,
    })

    if (error) {
      return new Response(JSON.stringify({ error: 'Unable to save submission' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    return new Response(JSON.stringify({ ok: true }), {
      status: 201,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid request payload' }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})
