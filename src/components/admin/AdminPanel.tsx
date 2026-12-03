import { useCallback, useEffect, useState } from 'react'
import { LogOut } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { AdminDashboard } from './AdminDashboard'
import { AdminLogin } from './AdminLogin'
import { AdminQuizManager } from './AdminQuizManager'
import { AdminSubmissionDetail } from './AdminSubmissionDetail'
import { AdminSubmissions } from './AdminSubmissions'
import {
  logAdminAction,
  type AdminQuestionRecord,
  type AuditLogRecord,
  type QuizSubmissionRecord,
} from './types'

type AdminTab = 'overview' | 'submissions' | 'quiz'

export function AdminPanel() {
  const [checkingAuth, setCheckingAuth] = useState(true)
  const [adminUserId, setAdminUserId] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<AdminTab>('overview')
  const [selectedSubmission, setSelectedSubmission] =
    useState<QuizSubmissionRecord | null>(null)

  const [submissions, setSubmissions] = useState<QuizSubmissionRecord[]>([])
  const [auditLogs, setAuditLogs] = useState<AuditLogRecord[]>([])
  const [questions, setQuestions] = useState<AdminQuestionRecord[]>([])

  const loadAdminData = useCallback(async () => {
    const [subRes, logRes, qRes] = await Promise.all([
      supabase
        .from('quiz_submissions')
        .select('*')
        .order('created_at', { ascending: false }),
      supabase
        .from('admin_audit_logs')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(20),
      supabase
        .from('quiz_questions_admin')
        .select('*')
        .order('sort_order', { ascending: true }),
    ])

    if (subRes.data) setSubmissions(subRes.data as QuizSubmissionRecord[])
    if (logRes.data) setAuditLogs(logRes.data as AuditLogRecord[])
    if (qRes.data) setQuestions(qRes.data as AdminQuestionRecord[])
  }, [])

  const verifySession = useCallback(async () => {
    const {
      data: { session },
    } = await supabase.auth.getSession()

    if (!session?.user) {
      setAdminUserId(null)
      setCheckingAuth(false)
      return
    }

    const { data: adminRecord } = await supabase
      .from('admin_users')
      .select('user_id')
      .eq('user_id', session.user.id)
      .maybeSingle()

    if (!adminRecord) {
      await supabase.auth.signOut()
      setAdminUserId(null)
      setCheckingAuth(false)
      return
    }

    setAdminUserId(session.user.id)
    await loadAdminData()
    setCheckingAuth(false)
  }, [loadAdminData])

  useEffect(() => {
    let active = true
    const init = async () => {
      if (active) {
        await verifySession()
      }
    }
    void init()
    return () => {
      active = false
    }
  }, [verifySession])

  const handleSignOut = async () => {
    if (adminUserId) {
      await logAdminAction(adminUserId, 'Admin signed out')
    }
    await supabase.auth.signOut()
    setAdminUserId(null)
  }

  if (checkingAuth) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-[#F3F0E9] text-xs tracking-[0.24em] text-[#88847D] uppercase">
        Verifying Session...
      </div>
    )
  }

  if (!adminUserId) {
    return <AdminLogin onSuccess={() => void verifySession()} />
  }

  return (
    <div className="min-h-dvh bg-[#F3F0E9] text-[#242321]">
      <header className="border-b border-[#EBE6DC] bg-[#FCFBF8]">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-6 py-5">
          <div>
            <p className="text-[10px] font-medium tracking-[0.26em] text-[#B79B70] uppercase">
              Lumière Administration
            </p>
            <h1 className="font-editorial text-2xl text-[#242321]">
              How Well Do You Know Rohith?
            </h1>
          </div>

          <div className="flex items-center gap-6">
            <nav aria-label="Admin navigation" className="flex items-center gap-5">
              {(
                [
                  { id: 'overview', label: 'Overview' },
                  { id: 'submissions', label: 'Submissions' },
                  { id: 'quiz', label: 'Quiz' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.id)
                    setSelectedSubmission(null)
                  }}
                  className={`cursor-pointer border-b-2 pb-1 text-xs font-medium tracking-[0.16em] uppercase transition-colors ${
                    activeTab === tab.id
                      ? 'border-[#526FE5] text-[#242321]'
                      : 'border-transparent text-[#88847D] hover:text-[#242321]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </nav>

            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium tracking-[0.14em] text-[#88847D] uppercase hover:text-[#242321]"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-10">
        {selectedSubmission ? (
          <AdminSubmissionDetail
            adminUserId={adminUserId}
            submission={selectedSubmission}
            onBack={() => setSelectedSubmission(null)}
          />
        ) : activeTab === 'overview' ? (
          <AdminDashboard
            submissions={submissions}
            auditLogs={auditLogs}
            onNavigateSubmissions={() => setActiveTab('submissions')}
            onNavigateQuiz={() => setActiveTab('quiz')}
            onSelectSubmission={(sub) => {
              setSelectedSubmission(sub)
              setActiveTab('submissions')
            }}
          />
        ) : activeTab === 'submissions' ? (
          <AdminSubmissions
            adminUserId={adminUserId}
            submissions={submissions}
            onSelectSubmission={(sub) => setSelectedSubmission(sub)}
          />
        ) : (
          <AdminQuizManager
            adminUserId={adminUserId}
            questions={questions}
            onRefresh={loadAdminData}
          />
        )}
      </main>
    </div>
  )
}
