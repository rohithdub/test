import { useState } from 'react'
import { ArrowDown, ArrowUp, Check, Eye, Pencil, Plus, Trash2, X } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { logAdminAction, type AdminQuestionRecord } from './types'

interface AdminQuizManagerProps {
  adminUserId: string
  questions: AdminQuestionRecord[]
  onRefresh: () => Promise<void>
}

export function AdminQuizManager({
  adminUserId,
  questions,
  onRefresh,
}: AdminQuizManagerProps) {
  const [newQuestionText, setNewQuestionText] = useState('')
  const [newType, setNewType] = useState<'multiple-choice' | 'open-ended'>('multiple-choice')
  const [newOptions, setNewOptions] = useState(['', '', '', ''])
  const [newCorrectIndex, setNewCorrectIndex] = useState<number | null>(null)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [showPreview, setShowPreview] = useState(false)

  const [editingId, setEditingId] = useState<string | null>(null)
  const [editQuestionText, setEditQuestionText] = useState('')
  const [editOptions, setEditOptions] = useState<string[]>([])
  const [editCorrectIndex, setEditCorrectIndex] = useState<number | null>(null)

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (saving) return

    const trimmed = newQuestionText.trim()
    if (!trimmed) {
      setError('Question text is required.')
      return
    }

    const isDuplicate = questions.some(
      (q) => q.question.trim().toLowerCase() === trimmed.toLowerCase()
    )
    if (isDuplicate) {
      setError('A question with this wording already exists.')
      return
    }

    const cleanOptions =
      newType === 'multiple-choice'
        ? newOptions.map((o) => o.trim()).filter(Boolean)
        : []

    if (newType === 'multiple-choice' && cleanOptions.length < 2) {
      setError('Please provide at least 2 answer options.')
      return
    }

    setSaving(true)
    setError('')

    const nextOrder =
      questions.length > 0 ? Math.max(...questions.map((q) => q.sort_order)) + 1 : 1

    const { error: insertError } = await supabase.from('quiz_questions_admin').insert({
      sort_order: nextOrder,
      type: newType,
      question: trimmed,
      options: cleanOptions,
      correct_index: newType === 'multiple-choice' ? newCorrectIndex : null,
      is_available: true,
      status: 'draft',
    })

    if (insertError) {
      setError(insertError.message)
      setSaving(false)
      return
    }

    await logAdminAction(adminUserId, 'Created draft question', { question: trimmed })
    setNewQuestionText('')
    setNewOptions(['', '', '', ''])
    setNewCorrectIndex(null)
    setSaving(false)
    await onRefresh()
  }

  const handleMove = async (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction
    if (targetIndex < 0 || targetIndex >= questions.length) return

    const current = questions[index]
    const target = questions[targetIndex]

    await Promise.all([
      supabase
        .from('quiz_questions_admin')
        .update({ sort_order: target.sort_order })
        .eq('id', current.id),
      supabase
        .from('quiz_questions_admin')
        .update({ sort_order: current.sort_order })
        .eq('id', target.id),
    ])

    await logAdminAction(adminUserId, 'Reordered questions', {
      movedId: current.id,
      direction,
    })
    await onRefresh()
  }

  const handleToggleAvailability = async (q: AdminQuestionRecord) => {
    await supabase
      .from('quiz_questions_admin')
      .update({ is_available: !q.is_available })
      .eq('id', q.id)

    await logAdminAction(adminUserId, 'Toggled question availability', {
      questionId: q.id,
      is_available: !q.is_available,
    })
    await onRefresh()
  }

  const handleDeleteDraft = async (q: AdminQuestionRecord) => {
    if (q.status !== 'draft') return
    await supabase.from('quiz_questions_admin').delete().eq('id', q.id)
    await logAdminAction(adminUserId, 'Deleted draft question', { questionId: q.id })
    await onRefresh()
  }

  const handlePublish = async (q: AdminQuestionRecord) => {
    if (q.status === 'published') return
    await supabase
      .from('quiz_questions_admin')
      .update({ status: 'published' })
      .eq('id', q.id)
    await logAdminAction(adminUserId, 'Published question', { questionId: q.id })
    await onRefresh()
  }

  const startEditing = (q: AdminQuestionRecord) => {
    setEditingId(q.id)
    setEditQuestionText(q.question)
    setEditOptions(q.options.length > 0 ? [...q.options] : ['', '', '', ''])
    setEditCorrectIndex(q.correct_index)
    setError('')
  }

  const handleSaveEdit = async (q: AdminQuestionRecord) => {
    const trimmed = editQuestionText.trim()
    if (!trimmed) {
      setError('Question text is required.')
      return
    }

    const isDuplicate = questions.some(
      (other) =>
        other.id !== q.id && other.question.trim().toLowerCase() === trimmed.toLowerCase()
    )
    if (isDuplicate) {
      setError('Another question with this wording already exists.')
      return
    }

    const cleanOptions =
      q.type === 'multiple-choice'
        ? editOptions.map((o) => o.trim()).filter(Boolean)
        : []

    if (q.type === 'multiple-choice' && cleanOptions.length < 2) {
      setError('Please provide at least 2 answer options.')
      return
    }

    setError('')
    await supabase
      .from('quiz_questions_admin')
      .update({
        question: trimmed,
        options: cleanOptions,
        correct_index: q.type === 'multiple-choice' ? editCorrectIndex : null,
      })
      .eq('id', q.id)

    await logAdminAction(adminUserId, 'Edited question', { questionId: q.id })
    setEditingId(null)
    await onRefresh()
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[11px] font-medium tracking-[0.22em] text-[#B79B70] uppercase">
            Questionnaire Editor
          </p>
          <p className="mt-1 text-sm text-[#88847D]">
            Published questions are locked; only draft items may be deleted.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowPreview((p) => !p)}
          className="inline-flex cursor-pointer items-center gap-2 border border-[#EBE6DC] bg-[#FCFBF8] px-4 py-2.5 text-xs font-medium tracking-[0.14em] text-[#242321] uppercase hover:border-[#526FE5]"
        >
          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{showPreview ? 'Close Preview' : 'Preview Quiz'}</span>
        </button>
      </div>

      {showPreview && (
        <div className="border border-[#526FE5]/30 bg-[#FCFBF8] p-6">
          <p className="text-[11px] font-medium tracking-[0.22em] text-[#526FE5] uppercase">
            Quiz Preview ({questions.filter((q) => q.is_available).length} active)
          </p>
          <ol className="mt-4 divide-y divide-[#EBE6DC]">
            {questions
              .filter((q) => q.is_available)
              .map((q, idx) => (
                <li key={q.id} className="py-3">
                  <p className="font-editorial text-lg text-[#242321]">
                    {idx + 1}. {q.question}
                  </p>
                  {q.options.length > 0 && (
                    <p className="mt-1 text-xs text-[#88847D]">{q.options.join(' · ')}</p>
                  )}
                </li>
              ))}
          </ol>
        </div>
      )}

      {/* Create Draft Question */}
      <form
        onSubmit={handleCreate}
        className="space-y-4 border border-[#EBE6DC] bg-[#FCFBF8] p-6"
      >
        <p className="text-[11px] font-medium tracking-[0.22em] text-[#88847D] uppercase">
          Add Draft Question
        </p>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
          <div className="sm:col-span-3">
            <input
              type="text"
              value={newQuestionText}
              onChange={(e) => setNewQuestionText(e.target.value)}
              placeholder="Enter question wording..."
              className="w-full border border-[#EBE6DC] bg-[#F3F0E9]/45 px-4 py-2.5 text-sm text-[#242321] focus:border-[#526FE5] focus:bg-[#FCFBF8] focus:outline-none"
            />
          </div>
          <select
            value={newType}
            onChange={(e) =>
              setNewType(e.target.value as 'multiple-choice' | 'open-ended')
            }
            className="border border-[#EBE6DC] bg-[#F3F0E9]/45 px-3 py-2.5 text-xs font-medium uppercase text-[#242321] focus:border-[#526FE5] focus:outline-none"
          >
            <option value="multiple-choice">Multiple Choice</option>
            <option value="open-ended">Open-Ended</option>
          </select>
        </div>

        {newType === 'multiple-choice' && (
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {newOptions.map((opt, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="radio"
                  name="correct-option"
                  checked={newCorrectIndex === idx}
                  onChange={() => setNewCorrectIndex(idx)}
                  aria-label={`Mark option ${idx + 1} as verified answer`}
                />
                <input
                  type="text"
                  value={opt}
                  onChange={(e) => {
                    const copy = [...newOptions]
                    copy[idx] = e.target.value
                    setNewOptions(copy)
                  }}
                  placeholder={`Option ${idx + 1}`}
                  className="w-full border border-[#EBE6DC] bg-[#F3F0E9]/45 px-3 py-2 text-sm text-[#242321] focus:border-[#526FE5] focus:bg-[#FCFBF8] focus:outline-none"
                />
              </div>
            ))}
          </div>
        )}

        {error && <p className="text-sm font-medium text-[#526FE5]">{error}</p>}

        <button
          type="submit"
          disabled={saving}
          className="inline-flex cursor-pointer items-center gap-2 bg-[#242321] px-5 py-2.5 text-xs font-medium tracking-[0.16em] text-[#FCFBF8] uppercase transition-colors hover:bg-[#526FE5] disabled:opacity-50"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{saving ? 'Saving...' : 'Add Draft Question'}</span>
        </button>
      </form>

      {/* Questions List */}
      <div className="border border-[#EBE6DC] bg-[#FCFBF8]">
        {questions.length === 0 ? (
          <p className="p-6 text-sm text-[#88847D]">
            No questions stored in <code>quiz_questions_admin</code> yet. Add a draft question above.
          </p>
        ) : (
          <ul className="divide-y divide-[#EBE6DC]">
            {questions.map((q, idx) => (
              <li key={q.id} className="p-5">
                {editingId === q.id ? (
                  <div className="space-y-3">
                    <input
                      type="text"
                      value={editQuestionText}
                      onChange={(e) => setEditQuestionText(e.target.value)}
                      className="w-full border border-[#EBE6DC] bg-[#F3F0E9]/45 px-3 py-2 text-sm text-[#242321] focus:border-[#526FE5] focus:bg-[#FCFBF8] focus:outline-none"
                    />
                    {q.type === 'multiple-choice' && (
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {editOptions.map((opt, oIdx) => (
                          <div key={oIdx} className="flex items-center gap-2">
                            <input
                              type="radio"
                              name={`edit-correct-${q.id}`}
                              checked={editCorrectIndex === oIdx}
                              onChange={() => setEditCorrectIndex(oIdx)}
                              aria-label={`Mark option ${oIdx + 1} as verified answer`}
                            />
                            <input
                              type="text"
                              value={opt}
                              onChange={(e) => {
                                const copy = [...editOptions]
                                copy[oIdx] = e.target.value
                                setEditOptions(copy)
                              }}
                              className="w-full border border-[#EBE6DC] bg-[#F3F0E9]/45 px-3 py-1.5 text-sm text-[#242321] focus:border-[#526FE5] focus:bg-[#FCFBF8] focus:outline-none"
                            />
                          </div>
                        ))}
                      </div>
                    )}
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void handleSaveEdit(q)}
                        className="inline-flex cursor-pointer items-center gap-1.5 bg-[#526FE5] px-4 py-1.5 text-xs font-medium uppercase text-[#FCFBF8]"
                      >
                        <Check className="h-3.5 w-3.5" />
                        <span>Save</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="inline-flex cursor-pointer items-center gap-1.5 border border-[#EBE6DC] px-4 py-1.5 text-xs font-medium uppercase text-[#88847D]"
                      >
                        <X className="h-3.5 w-3.5" />
                        <span>Cancel</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2.5 text-[10px] font-medium tracking-[0.16em] uppercase">
                        <span className="text-[#88847D]">#{idx + 1}</span>
                        <span className="border border-[#EBE6DC] px-2 py-0.5 text-[#88847D]">
                          {q.status}
                        </span>
                        {!q.is_available && (
                          <span className="text-[#B79B70]">Hidden</span>
                        )}
                      </div>
                      <p className="font-editorial mt-1.5 text-lg text-[#242321]">{q.question}</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => startEditing(q)}
                        aria-label="Edit question"
                        className="cursor-pointer border border-[#EBE6DC] p-2 text-[#88847D] hover:text-[#242321]"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMove(idx, -1)}
                        disabled={idx === 0}
                        aria-label="Move up"
                        className="cursor-pointer border border-[#EBE6DC] p-2 text-[#88847D] hover:text-[#242321] disabled:opacity-30"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMove(idx, 1)}
                        disabled={idx === questions.length - 1}
                        aria-label="Move down"
                        className="cursor-pointer border border-[#EBE6DC] p-2 text-[#88847D] hover:text-[#242321] disabled:opacity-30"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleAvailability(q)}
                        className="cursor-pointer border border-[#EBE6DC] px-3 py-1.5 text-[11px] font-medium tracking-[0.12em] text-[#242321] uppercase hover:border-[#526FE5]"
                      >
                        {q.is_available ? 'Disable' : 'Enable'}
                      </button>
                      {q.status === 'draft' && (
                        <>
                          <button
                            type="button"
                            onClick={() => void handlePublish(q)}
                            className="cursor-pointer bg-[#526FE5] px-3 py-1.5 text-[11px] font-medium tracking-[0.12em] text-[#FCFBF8] uppercase hover:bg-[#242321]"
                          >
                            Publish
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteDraft(q)}
                            aria-label="Delete draft"
                            className="cursor-pointer border border-[#EBE6DC] p-2 text-[#88847D] hover:border-[#526FE5] hover:text-[#526FE5]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
