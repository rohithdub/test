import { supabase } from '../../lib/supabase'

export interface QuizSubmissionRecord {
  id: string
  visitor_name: string
  answers: Record<string, number>
  open_ended_response: string
  is_completed: boolean
  created_at: string
}

export interface AdminQuestionRecord {
  id: string
  sort_order: number
  type: 'multiple-choice' | 'open-ended'
  question: string
  options: string[]
  correct_index: number | null
  is_available: boolean
  status: 'draft' | 'published'
  created_at: string
}

export interface AuditLogRecord {
  id: string
  admin_user_id: string
  action: string
  details: Record<string, unknown>
  created_at: string
}

export async function logAdminAction(
  adminUserId: string,
  action: string,
  details: Record<string, unknown> = {}
) {
  try {
    await supabase.from('admin_audit_logs').insert({
      admin_user_id: adminUserId,
      action,
      details,
    })
  } catch {
    // Non-blocking audit log
  }
}

export function formatAdminDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    }).format(new Date(iso))
  } catch {
    return iso
  }
}
