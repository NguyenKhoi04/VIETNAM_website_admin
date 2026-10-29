// ============================================================
// useExercise.ts – Bộ "chấm điểm + chống bỏ qua" dùng chung
//
// Quy tắc nghiệp vụ (theo yêu cầu):
//  • Sai → tô đỏ chét, BẮT BUỘC làm lại tới khi đúng mới được đi tiếp
//  • Chưa đúng hết → KHÔNG cho mở đáp án
//  • Đúng hết → hiện "Chúc mừng bạn đúng hết 1 bài học"
//  • Không khoá bài: mọi mục đều mở, không chặn điều hướng
// ============================================================
import { useCallback, useMemo, useState } from 'react'
import { GradeResult } from './types'

export interface ExerciseApi {
  /** id câu hỏi → kết quả chấm */
  results: Record<number | string, GradeResult>
  /** Tập id các câu đã đúng */
  solvedIds: number[]
  /** Số câu đã đúng / tổng số câu */
  solvedCount: number
  total: number
  /** true khi mọi câu đều đúng */
  allCorrect: boolean
  /** Đáp án đã được mở hay chưa (chỉ mở được khi đã đúng hết) */
  showAnswers: boolean
  /** Thông báo khi người dùng bấm mở đáp án lúc chưa xong */
  answerNotice: string
  /** Chấm 1 câu; trả về kết quả vừa chấm */
  grade: (id: number | string, ok: boolean, detail?: string) => GradeResult
  /** Xoá trạng thái chấm của 1 câu (khi người dùng sửa lại) */
  reset: (id: number | string) => void
  /** Bấm nút "Xem đáp án" */
  requestAnswers: () => void
  /** Làm lại toàn bộ bài */
  resetAll: () => void
}

/**
 * @param ids danh sách id câu hỏi của bài
 */
export function useExercise(ids: (number | string)[]): ExerciseApi {
  const [results, setResults] = useState<Record<number | string, GradeResult>>({})
  const [showAnswers, setShowAnswers] = useState(false)
  const [answerNotice, setAnswerNotice] = useState('')

  const solvedIds = useMemo(
    () => ids.filter(id => results[id]?.correct).map(id => Number(id)),
    [ids, results]
  )

  const total = ids.length
  const solvedCount = solvedIds.length
  const allCorrect = total > 0 && solvedCount === total

  const grade = useCallback((id: number | string, ok: boolean, detail?: string) => {
    const r: GradeResult = { correct: ok, detail }
    setResults(prev => ({ ...prev, [id]: r }))
    if (!ok) setAnswerNotice('')
    return r
  }, [])

  const reset = useCallback((id: number | string) => {
    setResults(prev => {
      const next = { ...prev }
      delete next[id]
      return next
    })
  }, [])

  const requestAnswers = useCallback(() => {
    if (allCorrect) {
      setShowAnswers(true)
      setAnswerNotice('')
    } else {
      setShowAnswers(false)
      setAnswerNotice(
        `🔒 Bạn cần làm đúng hết ${total} câu mới được mở đáp án (đã đúng ${solvedCount}/${total}).`
      )
    }
  }, [allCorrect, solvedCount, total])

  const resetAll = useCallback(() => {
    setResults({})
    setShowAnswers(false)
    setAnswerNotice('')
  }, [])

  return {
    results,
    solvedIds,
    solvedCount,
    total,
    allCorrect,
    showAnswers,
    answerNotice,
    grade,
    reset,
    requestAnswers,
    resetAll,
  }
}

// ── Chuẩn hoá chuỗi tiếng Việt để so sánh ───────────────────
export function normalize(s: string): string {
  return (s ?? '')
    .toLowerCase()
    .replace(/[.,!?;:"“”‘’()\-–—]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

/** So khớp câu trả lời, bỏ qua hoa/thường & dấu câu */
export function isMatch(input: string, answer: string, acceptAlso: string[] = []): boolean {
  const a = normalize(input)
  if (!a) return false
  const pool = [answer, ...acceptAlso].map(normalize)
  return pool.includes(a)
}

/** Xáo trộn mảng (Fisher–Yates) – không đổi mảng gốc */
export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/** Chuyển mảng sang chuỗi để so khớp câu đã sắp xếp */
export function joinWords(words: string[]): string {
  return words.join(' ').replace(/\s+/g, ' ').trim()
}
