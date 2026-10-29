// ============================================================
// SectionDialogue.tsx – 1.4 Hội thoại (3 dạng)
//   Dạng 1: trắc nghiệm
//   Dạng 2: sắp xếp hội thoại (kéo thả cả đoạn văn vào ô)
//   Dạng 3: điền từ bằng cách kéo ô từ vào ô
// ============================================================
import { useEffect, useState } from 'react'
import { DialogueQuestion } from './types'
import { Option } from './types'
import { ExerciseApi, normalize, shuffle } from './useExercise'
import { DragWordBank, DropSlot } from './ExerciseParts'

const KIND_LABEL: Record<DialogueQuestion['kind'], string> = {
  mcq: 'Dạng 1 · Trắc nghiệm',
  arrange: 'Dạng 2 · Sắp xếp hội thoại',
  'drag-word': 'Dạng 3 · Điền từ',
}

export default function SectionDialogue({
  questions,
  api,
}: {
  questions: DialogueQuestion[]
  api: ExerciseApi
}) {
  return (
    <section className="nnn-section">
      <header className="nnn-section-head">
        <h3>1.4. Hội thoại</h3>
        <span className="nnn-badge">3 dạng</span>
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

            <p className="nnn-instruction">
              <strong>{q.title}</strong> — {q.instruction}
            </p>

            {q.kind === 'mcq' && <DialogueMcq q={q} api={api} solved={solved} wrong={wrong} />}
            {q.kind === 'arrange' && <DialogueArrange q={q} api={api} solved={solved} />}
            {q.kind === 'drag-word' && <DialogueDragWord q={q} api={api} solved={solved} />}

            {wrong && (
              <div className="nnn-feedback nnn-feedback-error">
                ❌ Chưa đúng! Hãy làm lại cho đến khi đúng.
              </div>
            )}

            {api.showAnswers && (
              <div className="nnn-feedback nnn-feedback-answer">
                <strong>Đáp án:</strong>{' '}
                {q.kind === 'mcq'
                  ? `${q.answer} — ${
                      q.options?.find(o => o.key === q.answer)?.text ?? ''
                    }`
                  : q.kind === 'arrange'
                    ? (q.linesShuffled ?? q.lines.map(l => l.text)).join(' → ')
                    : (q.blanks ?? []).map(b => b.answer).join(' / ')}
              </div>
            )}
          </div>
        )
      })}
    </section>
  )
}

// ── Dạng 1: trắc nghiệm ─────────────────────────────────────
function DialogueMcq({
  q,
  api,
  solved,
}: {
  q: DialogueQuestion
  api: ExerciseApi
  solved: boolean
  wrong: boolean
}) {
  const result = api.results[q.id]

  return (
    <>
      <div className="nnn-dialogue">
        {q.lines.map((l, i) => (
          <div key={i} className={`nnn-bubble ${l.text === '___' ? 'is-blank' : ''}`}>
            <span className="nnn-speaker">{l.speaker}</span>
            <span className="nnn-bubble-text">{l.text}</span>
          </div>
        ))}
      </div>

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
              onClick={() => api.grade(q.id, opt.key === q.answer, q.explain)}
            >
              <span className="nnn-option-key">{opt.key}</span>
              <span className="nnn-option-text">{opt.text}</span>
            </button>
          )
        })}
      </div>
    </>
  )
}

// ── Dạng 2: kéo thả cả đoạn hội thoại ────────────────────────
function DialogueArrange({
  q,
  api,
  solved,
}: {
  q: DialogueQuestion
  api: ExerciseApi
  solved: boolean
}) {
  const [pool] = useState(() => shuffle(q.linesShuffled ?? q.lines.map(l => l.text)))
  const [items, setItems] = useState<string[]>(pool)
  const [placed, setPlaced] = useState<string[]>([])
  const [status, setStatus] = useState<'idle' | 'correct' | 'wrong'>('idle')

  const correctOrder = (q.linesShuffled ?? q.lines.map(l => l.text)).join('|')

  useEffect(() => {
    if (solved) setStatus('correct')
  }, [solved])

  const check = () => {
    const ok = normalize(placed.join('|')) === normalize(correctOrder)
    setStatus(ok ? 'correct' : 'wrong')
    api.grade(q.id, ok, `Đáp án: ${q.lines.map(l => l.text).join(' → ')}`)
    if (!ok) {
      setTimeout(() => {
        setPlaced([])
        setItems(pool)
        setStatus('idle')
      }, 900)
    }
  }

  return (
    <>
      <div
        className={`nnn-arrange-target nnn-arrange-lines nnn-slot-${status}`}
        onDragOver={e => e.preventDefault()}
        onDrop={e => {
          e.preventDefault()
          const t = e.dataTransfer.getData('text/plain')
          if (!t) return
          const idx = items.indexOf(t)
          if (idx === -1) return
          setItems(it => it.filter((_, k) => k !== idx))
          setPlaced(p => [...p, t])
          setStatus('idle')
        }}
      >
        {placed.length === 0 && (
          <span className="nnn-slot-ph">Kéo từng đoạn hội thoại vào đây theo đúng thứ tự</span>
        )}
        {placed.map((t, i) => (
          <button
            key={`${t}-${i}`}
            className="nnn-line-chip"
            onClick={() => {
              setPlaced(p => p.filter((_, k) => k !== i))
              setItems(it => [...it, t])
              setStatus('idle')
            }}
          >
            <span className="nnn-line-no">{i + 1}</span> {t}
          </button>
        ))}
      </div>

      <div className="nnn-bank nnn-bank-lines">
        {items.map((t, i) => (
          <span
            key={`${t}-${i}`}
            className="nnn-line-chip is-pool"
            draggable={!solved}
            onDragStart={e => {
              e.dataTransfer.setData('text/plain', t)
              e.dataTransfer.effectAllowed = 'move'
            }}
            onClick={() => {
              setItems(it => it.filter((_, k) => k !== i))
              setPlaced(p => [...p, t])
              setStatus('idle')
            }}
          >
            {t}
          </span>
        ))}
      </div>

      {!solved && (
        <div className="nnn-row">
          <button
            className="nnn-btn nnn-btn-sm"
            onClick={() => {
              setPlaced([])
              setItems(pool)
              setStatus('idle')
            }}
          >
            ↺ Làm lại
          </button>
          <button
            className="nnn-btn nnn-btn-primary nnn-btn-sm"
            onClick={check}
            disabled={placed.length === 0}
          >
            ✔ Kiểm tra
          </button>
        </div>
      )}
    </>
  )
}

// ── Dạng 3: điền từ kéo thả ─────────────────────────────────
function DialogueDragWord({
  q,
  api,
  solved,
}: {
  q: DialogueQuestion
  api: ExerciseApi
  solved: boolean
}) {
  const blanks = q.blanks ?? []
  const [values, setValues] = useState<string[]>(() => blanks.map(() => ''))
  const [status, setStatus] = useState<'idle' | 'correct' | 'wrong'>('idle')

  useEffect(() => {
    if (solved) {
      setValues(blanks.map(b => b.answer))
      setStatus('correct')
    }
  }, [solved])

  const used = values.filter(Boolean)

  const drop = (index: number, text: string) => {
    const next = [...values]
    next[index] = text
    setValues(next)
    setStatus('idle')
  }

  const check = () => {
    const ok = blanks.every((b, i) => normalize(values[i] ?? '') === normalize(b.answer))
    setStatus(ok ? 'correct' : 'wrong')
    api.grade(q.id, ok, `Đáp án: ${blanks.map(b => b.answer).join(' / ')}`)
    if (!ok) {
      setTimeout(() => {
        setValues(blanks.map(() => ''))
        setStatus('idle')
      }, 900)
    }
  }

  return (
    <>
      <div className="nnn-dialogue">
        {q.lines.map((l, i) => (
          <div key={i} className="nnn-bubble">
            <span className="nnn-speaker">{l.speaker}</span>
            <span className="nnn-bubble-text">
              {l.text.split('___').map((part, pi, arr) => {
                if (pi === arr.length - 1) return <span key={pi}>{part}</span>
                const slotIndex = values.findIndex((_, vi) => vi === pi)
                return (
                  <span key={pi}>
                    {part}
                    <DropSlot
                      value={values[slotIndex] ?? ''}
                      onDrop={t => drop(slotIndex, t)}
                      onClear={() => {
                        const next = [...values]
                        next[slotIndex] = ''
                        setValues(next)
                        setStatus('idle')
                        api.reset(q.id)
                      }}
                      state={status === 'correct' ? 'correct' : status === 'wrong' ? 'wrong' : 'idle'}
                      width={100}
                      placeholder={`ô ${pi + 1}`}
                    />
                  </span>
                )
              })}
            </span>
          </div>
        ))}
      </div>

      <DragWordBank words={q.bank ?? []} used={used} disabled={solved} />

      {!solved && (
        <button
          className="nnn-btn nnn-btn-primary nnn-btn-sm"
          onClick={check}
          disabled={values.every(v => !v)}
        >
          ✔ Kiểm tra
        </button>
      )}
    </>
  )
}
