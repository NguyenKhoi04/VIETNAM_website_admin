// ============================================================
// SectionFill.tsx – 1.2 Điền từ vào chỗ trống (3 dạng)
//   Dạng 1: kéo thả ô từ vào ô
//   Dạng 2: có hình ảnh sẵn → gõ từ
//   Dạng 3: có hình ảnh → sắp xếp chữ cái thành từ hoàn chỉnh
// ============================================================
import { useEffect, useState } from 'react'
import { FillQuestion } from './types'
import { ExerciseApi, isMatch, normalize } from './useExercise'
import { DragWordBank, DropSlot, LetterTray } from './ExerciseParts'

export default function SectionFill({
  questions,
  api,
}: {
  questions: FillQuestion[]
  api: ExerciseApi
}) {
  return (
    <section className="nnn-section">
      <header className="nnn-section-head">
        <h3>1.2. Điền từ vào chỗ trống</h3>
        <span className="nnn-badge">3 dạng: kéo thả · gõ theo hình · xếp chữ cái</span>
      </header>

      {questions.map((q, qi) => (
        <FillItem key={q.id} index={qi} q={q} api={api} />
      ))}
    </section>
  )
}

function FillItem({
  q,
  index,
  api,
}: {
  q: FillQuestion
  index: number
  api: ExerciseApi
}) {
  const result = api.results[q.id]
  const solved = !!result?.correct
  const wrong = !!result && !result.correct

  const label =
    q.kind === 'drag-bank'
      ? 'Dạng 1 · Kéo thả'
      : q.kind === 'type-image'
        ? 'Dạng 2 · Gõ theo hình'
        : 'Dạng 3 · Xếp chữ cái'

  return (
    <div className={`nnn-card ${wrong ? 'is-wrong-card' : ''} ${solved ? 'is-correct-card' : ''}`}>
      <div className="nnn-q-head">
        <span className="nnn-q-index">Câu {index + 1}</span>
        <span className="nnn-chip-tag">{label}</span>
        {solved && <span className="nnn-ok">✔ Đúng</span>}
      </div>

      {q.image && (
        <div className="nnn-figure">
          <img src={q.image} alt={q.hint ?? 'Hình minh hoạ'} />
        </div>
      )}

      {q.kind === 'drag-bank' && <DragFill q={q} api={api} solved={solved} />}

      {q.kind === 'type-image' && <TypeFill q={q} api={api} solved={solved} />}

      {q.kind === 'letter-order' && (
        <LetterTray
          letters={q.letters ?? []}
          answer={q.answer}
          disabled={solved}
          showAnswer={api.showAnswers}
          onResult={ok => api.grade(q.id, ok, `Đáp án: ${q.answer}`)}
        />
      )}

      {q.hint && !api.showAnswers && <div className="nnn-hint">💡 {q.hint}</div>}

      {wrong && (
        <div className="nnn-feedback nnn-feedback-error">
          ❌ Chưa đúng! Thử lại cho đến khi đúng nhé.
        </div>
      )}

      {api.showAnswers && (
        <div className="nnn-feedback nnn-feedback-answer">
          <strong>Đáp án:</strong> {q.answer}
        </div>
      )}
    </div>
  )
}

// ── Dạng 1: kéo thả ─────────────────────────────────────────
function DragFill({ q, api, solved }: { q: FillQuestion; api: ExerciseApi; solved: boolean }) {
  const [value, setValue] = useState('')
  const [status, setStatus] = useState<'idle' | 'correct' | 'wrong'>('idle')

  useEffect(() => {
    if (solved) {
      setValue(q.answer)
      setStatus('correct')
    }
  }, [solved, q.answer])

  const drop = (text: string) => {
    setValue(text)
    const ok = normalize(text) === normalize(q.answer)
    setStatus(ok ? 'correct' : 'wrong')
    api.grade(q.id, ok, `Đáp án: ${q.answer}`)
    if (!ok) {
      setTimeout(() => {
        setValue('')
        setStatus('idle')
      }, 900)
    }
  }

  const [before, after] = q.sentence.split('___')

  return (
    <div className="nnn-fill-wrap">
      <p className="nnn-sentence">
        {before}
        <DropSlot
          value={value}
          onDrop={drop}
          onClear={() => {
            setValue('')
            setStatus('idle')
            api.reset(q.id)
          }}
          state={status}
          width={110}
        />
        {after}
      </p>

      <DragWordBank words={q.bank ?? []} used={value ? [value] : []} disabled={solved} />
    </div>
  )
}

// ── Dạng 2: gõ theo hình ────────────────────────────────────
function TypeFill({ q, api, solved }: { q: FillQuestion; api: ExerciseApi; solved: boolean }) {
  const [text, setText] = useState('')
  const [status, setStatus] = useState<'idle' | 'correct' | 'wrong'>('idle')

  useEffect(() => {
    if (solved) {
      setText(q.answer)
      setStatus('correct')
    }
  }, [solved, q.answer])

  const check = () => {
    const ok = isMatch(text, q.answer)
    setStatus(ok ? 'correct' : 'wrong')
    api.grade(q.id, ok, `Đáp án: ${q.answer}`)
    if (!ok) {
      setTimeout(() => {
        setText('')
        setStatus('idle')
      }, 900)
    }
  }

  const [before, after] = q.sentence.split('___')

  return (
    <div className="nnn-fill-wrap">
      <p className="nnn-sentence">
        {before}
        <input
          className={`nnn-input nnn-slot-${status}`}
          value={text}
          onChange={e => {
            setText(e.target.value)
            setStatus('idle')
          }}
          onKeyDown={e => e.key === 'Enter' && !solved && check()}
          placeholder="Gõ từ..."
          disabled={solved}
        />
        {after}
      </p>
      {!solved && (
        <button
          className="nnn-btn nnn-btn-primary nnn-btn-sm"
          onClick={check}
          disabled={!text.trim()}
        >
          ✔ Kiểm tra
        </button>
      )}
    </div>
  )
}
