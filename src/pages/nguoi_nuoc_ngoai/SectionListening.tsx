// ============================================================
// SectionListening.tsx – 1.5 Nghe và điền từ (3 dạng)
//   Dạng 1: nghe → trắc nghiệm
//   Dạng 2: nghe → tự điền từ
//   Dạng 3: nghe → chọn hình ảnh
// ============================================================
import { useEffect, useState } from 'react'
import { ListeningQuestion, Option } from './types'
import { ExerciseApi, isMatch, normalize } from './useExercise'
import { AudioButton } from './ExerciseParts'

const KIND_LABEL: Record<ListeningQuestion['kind'], string> = {
  'listen-mcq':   'Dạng 1 · Nghe – Trắc nghiệm',
  'listen-fill':  'Dạng 2 · Nghe – Tự điền từ',
  'listen-image': 'Dạng 3 · Nghe – Chọn hình ảnh',
}

export default function SectionListening({
  questions,
  api,
}: {
  questions: ListeningQuestion[]
  api: ExerciseApi
}) {
  return (
    <section className="nnn-section">
      <header className="nnn-section-head">
        <h3>1.5. Nghe và điền từ</h3>
        <span className="nnn-badge">3 dạng: nghe – trắc nghiệm · tự điền · chọn hình</span>
      </header>

      {questions.map((q, qi) => {
        const result = api.results[q.id]
        const solved = !!result?.correct
        const wrong  = !!result && !result.correct

        return (
          <div
            key={q.id}
            className={`nnn-card ${wrong ? 'is-wrong-card' : ''} ${solved ? 'is-correct-card' : ''}`}
          >
            <div className="nnn-q-head">
              <span className="nnn-q-index">Câu {qi + 1}</span>
              <span className="nnn-chip-tag">{KIND_LABEL[q.kind]}</span>
              {solved && <span className="nnn-ok">✔ Đúng</span>}
            </div>

            <div className="nnn-listen-row">
              <AudioButton text={q.audioText} src={q.audioSrc} />
              <p className="nnn-instruction">{q.instruction}</p>
            </div>

            {q.kind === 'listen-mcq'   && <ListenMcq   q={q} api={api} solved={solved} />}
            {q.kind === 'listen-fill'  && <ListenFill  q={q} api={api} solved={solved} />}
            {q.kind === 'listen-image' && <ListenImage q={q} api={api} solved={solved} />}

            {wrong && (
              <div className="nnn-feedback nnn-feedback-error">
                ❌ Chưa đúng! Nghe lại và thử chọn đáp án khác nhé.
              </div>
            )}

            {api.showAnswers && (
              <div className="nnn-feedback nnn-feedback-answer">
                <strong>Đáp án:</strong>{' '}
                {q.kind === 'listen-mcq'
                  ? `${q.answer} — ${q.options?.find(o => o.key === q.answer)?.text ?? ''}`
                  : q.kind === 'listen-fill'
                    ? q.answer
                    : q.images?.find(i => i.id === q.correctImage)?.label ?? ''}
              </div>
            )}
          </div>
        )
      })}
    </section>
  )
}

// ── Dạng 1: nghe → trắc nghiệm ──────────────────────────────
function ListenMcq({
  q,
  api,
  solved,
}: {
  q: ListeningQuestion
  api: ExerciseApi
  solved: boolean
}) {
  const result = api.results[q.id]

  return (
    <div className="nnn-options">
      {(q.options ?? []).map((opt: Option) => {
        const cls = [
          'nnn-option',
          solved && opt.key === q.answer ? 'is-correct' : '',
          result && !result.correct ? 'is-wrong' : '',
          solved ? 'is-locked' : '',
        ]
          .filter(Boolean)
          .join(' ')

        return (
          <button
            key={opt.key}
            className={cls}
            disabled={solved}
            onClick={() => api.grade(q.id, opt.key === q.answer, `Đáp án: ${q.answer}`)}
          >
            <span className="nnn-option-key">{opt.key}</span>
            <span className="nnn-option-text">{opt.text}</span>
          </button>
        )
      })}
    </div>
  )
}

// ── Dạng 2: nghe → tự điền từ ───────────────────────────────
function ListenFill({
  q,
  api,
  solved,
}: {
  q: ListeningQuestion
  api: ExerciseApi
  solved: boolean
}) {
  const [text, setText] = useState('')
  const [status, setStatus] = useState<'idle' | 'correct' | 'wrong'>('idle')

  useEffect(() => {
    if (solved) {
      setText(q.answer ?? '')
      setStatus('correct')
    }
  }, [solved, q.answer])

  const check = () => {
    const ok = isMatch(text, q.answer ?? '')
    setStatus(ok ? 'correct' : 'wrong')
    api.grade(q.id, ok, `Đáp án: ${q.answer}`)
    if (!ok) {
      setTimeout(() => {
        setText('')
        setStatus('idle')
      }, 900)
    }
  }

  if (!q.sentence) return null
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
          placeholder="Gõ từ nghe được..."
          disabled={solved}
          style={{ minWidth: 120 }}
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

// ── Dạng 3: nghe → chọn hình ảnh ────────────────────────────
function ListenImage({
  q,
  api,
  solved,
}: {
  q: ListeningQuestion
  api: ExerciseApi
  solved: boolean
}) {
  const [chosen, setChosen] = useState<string | null>(null)
  const result = api.results[q.id]

  const pick = (id: string) => {
    if (solved) return
    setChosen(id)
    const ok = id === q.correctImage
    api.grade(q.id, ok, `Đáp án đúng: ${q.images?.find(i => i.id === q.correctImage)?.label}`)
    if (!ok) {
      setTimeout(() => setChosen(null), 900)
    }
  }

  return (
    <div className="nnn-image-grid">
      {(q.images ?? []).map(img => {
        const isChosen  = chosen === img.id
        const isCorrect = solved && img.id === q.correctImage
        const isWrong   = result && !result.correct && isChosen

        return (
          <button
            key={img.id}
            className={[
              'nnn-image-option',
              isCorrect ? 'is-correct'   : '',
              isWrong   ? 'is-wrong'     : '',
              solved    ? 'is-locked'    : '',
            ].filter(Boolean).join(' ')}
            onClick={() => pick(img.id)}
            disabled={solved}
          >
            <img src={img.src} alt={img.label} />
            <span>{img.label}</span>
          </button>
        )
      })}
    </div>
  )
}
