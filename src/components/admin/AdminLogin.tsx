import { useState, type FormEvent } from 'react'
import { Lock } from 'lucide-react'
import { isSupabaseConfigured, supabase } from '../../lib/supabase'

interface AdminLoginProps {
  onSuccess: () => void
}

const MAX_ATTEMPTS = 5
const LOCKOUT_MS = 30_000

export function AdminLogin({ onSuccess }: AdminLoginProps) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [attempts, setAttempts] = useState(0)
  const [lockedUntil, setLockedUntil] = useState<number | null>(null)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (loading) return

    if (!isSupabaseConfigured) {
      setError('Backend authentication is not configured for this environment.')
      return
    }

    const now = Date.now()
    if (lockedUntil && now < lockedUntil) {
      const remaining = Math.ceil((lockedUntil - now) / 1000)
      setError(`Too many attempts. Please wait ${remaining}s before trying again.`)
      return
    }

    const trimmedEmail = email.trim()
    if (!trimmedEmail || !password) {
      setError('Please enter both email and password.')
      return
    }

    setLoading(true)
    setError('')

    const { data, error: authError } = await supabase.auth.signInWithPassword({
      email: trimmedEmail,
      password,
    })

    if (authError || !data.user) {
      const nextAttempts = attempts + 1
      setAttempts(nextAttempts)
      if (nextAttempts >= MAX_ATTEMPTS) {
        setLockedUntil(Date.now() + LOCKOUT_MS)
        setAttempts(0)
        setError('Too many failed attempts. Please wait 30 seconds.')
      } else {
        setError('Invalid credentials or unauthorized account.')
      }
      setLoading(false)
      return
    }

    // Verify server-side admin_users membership
    const { data: adminRecord, error: adminError } = await supabase
      .from('admin_users')
      .select('user_id')
      .eq('user_id', data.user.id)
      .maybeSingle()

    if (adminError || !adminRecord) {
      await supabase.auth.signOut()
      setError('This account is not authorized for administrative access.')
      setLoading(false)
      return
    }

    setLoading(false)
    onSuccess()
  }

  return (
    <div className="flex min-h-dvh w-full items-center justify-center bg-[#F3F0E9] px-6 py-12 text-[#242321]">
      <div className="w-full max-w-md border border-[#EBE6DC] bg-[#FCFBF8] p-8 sm:p-10">
        <div className="mb-6 flex items-center gap-2.5 text-[11px] font-medium tracking-[0.26em] text-[#B79B70] uppercase">
          <Lock className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Private Administration</span>
        </div>

        <h1 className="font-editorial text-4xl font-normal tracking-tight text-[#242321]">
          Lumière <span className="italic">Admin</span>
        </h1>
        <p className="mt-2 text-sm text-[#88847D]">
          Sign in with your authorized administrator account.
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5" noValidate>
          <div>
            <label
              htmlFor="admin-email"
              className="block text-[11px] font-medium tracking-[0.18em] text-[#88847D] uppercase"
            >
              Email Address
            </label>
            <input
              id="admin-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-2 w-full border border-[#EBE6DC] bg-[#F3F0E9]/45 px-4 py-3 text-sm text-[#242321] focus:border-[#526FE5] focus:bg-[#FCFBF8] focus:outline-none"
              placeholder="admin@example.com"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="block text-[11px] font-medium tracking-[0.18em] text-[#88847D] uppercase"
            >
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-2 w-full border border-[#EBE6DC] bg-[#F3F0E9]/45 px-4 py-3 text-sm text-[#242321] focus:border-[#526FE5] focus:bg-[#FCFBF8] focus:outline-none"
              placeholder="••••••••"
            />
          </div>

          {error && (
            <p role="alert" className="text-sm font-medium text-[#526FE5]">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full cursor-pointer bg-[#242321] px-6 py-3.5 text-xs font-medium tracking-[0.22em] text-[#FCFBF8] uppercase transition-colors hover:bg-[#526FE5] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? 'Verifying...' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  )
}
