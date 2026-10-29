// ============================================================
// SectionGrammar.tsx – 1.3 Bài tập ngữ pháp (4 dạng)
//   Dạng 1: điền từ hoàn chỉnh (kéo thả ô từ vào ô)
//   Dạng 2: viết lại câu
//   Dạng 3: sắp xếp câu
//   Dạng 4: có hình ảnh → kéo thả từ tạo câu đúng
// ============================================================
import { useEffect, useState } from 'react'
import { GrammarQuestion } from './types'
import { ExerciseApi, isMatch, normalize } from './useExercise'
import { ArrangeTray, DragWordBank, DropSlot } from './ExerciseParts'

const KIND_LABEL: Record<GrammarQuestion['kind'], string> = {
  'drag-fill': 'Dạng 1 · Điền từ (kéo thả)',
  rewrite: 'Dạng 2 · Viết lại câu',
  arrange: 'Dạng 3 · Sắp xếp câu',
  'image-arrange': 'Dạng 4 · Nhìn hình xếp câu',
}

export default function SectionGrammar({
  questions,
  api,
}: {
  questions: GrammarQuestion[]
  api: ExerciseApi
}) {
  return (
    <section className="nnn-section">
      <header className="nnn-section-head">
        <h3>1.3. Bài tập ngữ pháp</h3>
        <span className="nnn-badge">4 dạng</span>
      </header>

      {questions.map((q, qi) => {
        const result = api.results[q.id]
        const solved = !!result?.correct
        const wrong = !!result && !result.correct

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

            <p className="nnn-instruction">{q.instruction}</p>

            {q.image && (
              <div className="nnn-figure">
                <img src={q.image} alt="Hình gợi ý" />
              </div>
            )}

            {q.kind === 'drag-fill' && <DragFillItem q={q} api={api} solved={solved} />}

            {(q.kind === 'arrange' || q.kind === 'image-arrange') && (
              <>
                {q.kind === 'image-arrange' && <p className="nnn-prompt">{q.prompt}</p>}
                <ArrangeTray
                  words={q.words ?? []}
                  answer={q.answer}
                  onResult={ok => api.grade(q.id, ok, `Đáp án: ${q.answer}`)}
                  disabled={solved}
                  showAnswer={api.showAnswers}
                />
              </>
            )}

            {q.kind === 'rewrite' && <RewriteItem q={q} api={api} solved={solved} />}

            {wrong && (
              <div className="nnn-feedback nnn-feedback-error">
                ❌ Chưa đúng! Hãy làm lại cho đến khi đúng.
              </div>
            )}

            {api.showAnswers && (
              <div className="nnn-feedback nnn-feedback-answer">
                <strong>Đáp án:</strong> {q.answer}
                {q.acceptAlso && q.acceptAlso.length > 0 && (
                  <> (chấp nhận: {q.acceptAlso.join(' / ')})</>
                )}
              </div>
            )}
          </div>
        )
      })}
    </section>
  )
}

// ── Dạng 1 ──────────────────────────────────────────────────
function DragFillItem({
  q,
  api,
  solved,
}: {
  q: GrammarQuestion
  api: ExerciseApi
  solved: boolean
}) {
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

  const [before, after] = q.prompt.split('___')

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

// ── Dạng 2: viết lại câu ────────────────────────────────────
function RewriteItem({
  q,
  api,
  solved,
}: {
  q: GrammarQuestion
  api: ExerciseApi
  solved: boolean
}) {
  const [text, setText] = useState('')
  const [status, setStatus] = useState<'idle' | 'correct' | 'wrong'>('idle')

  useEffect(() => {
    if (solved) {
      setText(q.answer)
      setStatus('correct')
    }
  }, [solved, q.answer])

  const check = () => {
    const ok = isMatch(text, q.answer, q.acceptAlso)
    setStatus(ok ? 'correct' : 'wrong')
    api.grade(q.id, ok, `Đáp án: ${q.answer}`)
    if (!ok) {
      setTimeout(() => {
        setText('')
        setStatus('idle')
      }, 900)
    }
  }

  return (
    <div className="nnn-fill-wrap">
      <div className="nnn-prompt-box">
        <span className="nnn-prompt-label">Câu gốc</span>
        {q.prompt}
      </div>
      <input
        className={`nnn-input nnn-input-wide nnn-slot-${status}`}
        value={text}
        onChange={e => {
          setText(e.target.value)
          setStatus('idle')
        }}
        onKeyDown={e => e.key === 'Enter' && !solved && check()}
        placeholder="Viết câu trả lời của bạn..."
        disabled={solved}
      />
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
