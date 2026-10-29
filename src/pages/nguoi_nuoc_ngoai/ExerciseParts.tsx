// ============================================================
// ExerciseParts.tsx – Các "khối tương tác" dùng chung
//   • DragWordBank   – kéo từ trong ngân hàng vào ô
//   • DropSlot       – ô nhận kéo-thả
//   • LetterTray     – sắp xếp chữ cái
//   • ArrangeTray    – sắp xếp từ / đoạn hội thoại
//   • AudioButton    – phát TTS tiếng Việt
// ============================================================
import React, { useState } from 'react'
import { normalize, shuffle } from './useExercise'

// ── Ô nhận kéo thả ───────────────────────────────────────────
export function DropSlot({
  value,
  onDrop,
  onClear,
  state,
  width = 130,
  placeholder = 'Kéo vào đây',
}: {
  value: string
  onDrop: (text: string) => void
  onClear: () => void
  state?: 'idle' | 'correct' | 'wrong'
  width?: number | string
  placeholder?: string
}) {
  const [over, setOver] = useState(false)
  return (
    <span
      className={`nnn-slot nnn-slot-${state ?? 'idle'} ${over ? 'is-over' : ''} ${
        value ? 'has-value' : ''
      }`}
      style={{ minWidth: width }}
      onDragOver={e => {
        e.preventDefault()
        setOver(true)
      }}
      onDragLeave={() => setOver(false)}
      onDrop={e => {
        e.preventDefault()
        setOver(false)
        const t = e.dataTransfer.getData('text/plain')
        if (t) onDrop(t)
      }}
      onClick={() => value && onClear()}
      title={value ? 'Bấm để lấy lại từ' : placeholder}
    >
      {value || <span className="nnn-slot-ph">{placeholder}</span>}
    </span>
  )
}

// ── Ngân hàng từ (kéo thả) ───────────────────────────────────
export function DragWordBank({
  words,
  used,
  disabled,
}: {
  words: string[]
  used: string[]
  disabled?: boolean
}) {
  return (
    <div className="nnn-bank">
      {words.map((w, i) => {
        const isUsed = used.includes(w)
        return (
          <span
            key={`${w}-${i}`}
            className={`nnn-chip ${isUsed ? 'is-used' : ''}`}
            draggable={!disabled && !isUsed}
            onDragStart={e => {
              e.dataTransfer.setData('text/plain', w)
              e.dataTransfer.effectAllowed = 'move'
            }}
            // Cho phép bấm để đưa vào ô trống đầu tiên (hỗ trợ cảm ứng)
          >
            {w}
          </span>
        )
      })}
    </div>
  )
}

// ── Sắp xếp chữ cái thành từ ─────────────────────────────────
export function LetterTray({
  letters,
  answer,
  onResult,
  disabled,
  showAnswer,
}: {
  letters: string[]
  answer: string
  onResult: (ok: boolean) => void
  disabled?: boolean
  showAnswer?: boolean
}) {
  const [picked, setPicked] = useState<number[]>([])
  const [status, setStatus] = useState<'idle' | 'correct' | 'wrong'>('idle')

  const reset = () => {
    setPicked([])
    setStatus('idle')
  }

  const check = () => {
    const typed = picked.map(i => letters[i]).join('')
    const ok = normalize(typed) === normalize(answer)
    setStatus(ok ? 'correct' : 'wrong')
    onResult(ok)
    if (!ok) setTimeout(() => setPicked([]), 900)
  }

  return (
    <div className="nnn-letter-wrap">
      <div className={`nnn-letter-answer nnn-slot-${status}`}>
        {picked.length === 0 && <span className="nnn-slot-ph">Bấm chữ cái bên dưới</span>}
        {picked.map((idx, pos) => (
          <button
            key={pos}
            className="nnn-letter-chip"
            onClick={() => {
              setPicked(p => p.filter((_, k) => k !== pos))
              setStatus('idle')
            }}
          >
            {letters[idx]}
          </button>
        ))}
      </div>

      <div className="nnn-bank">
        {letters.map((ch, i) => {
          const used = picked.includes(i)
          return (
            <button
              key={`${ch}-${i}`}
              className={`nnn-chip nnn-chip-btn ${used ? 'is-used' : ''}`}
              disabled={used || disabled}
              onClick={() => {
                setPicked(p => [...p, i])
                setStatus('idle')
              }}
            >
              {ch}
            </button>
          )
        })}
      </div>

      <div className="nnn-row">
        <button className="nnn-btn nnn-btn-sm" onClick={reset} disabled={disabled}>
          ↺ Xoá
        </button>
        <button
          className="nnn-btn nnn-btn-primary nnn-btn-sm"
          onClick={check}
          disabled={disabled || picked.length === 0}
        >
          ✔ Kiểm tra
        </button>
      </div>

      {showAnswer && <AnswerLine label="Đáp án" answer={answer} />}
    </div>
  )
}

// ── Sắp xếp từ thành câu ─────────────────────────────────────
export function ArrangeTray({
  words,
  answer,
  onResult,
  disabled,
  pool,
  showAnswer,
}: {
  words: string[]
  answer: string
  onResult: (ok: boolean) => void
  disabled?: boolean
  /** Các cách sắp xếp khác vẫn được chấp nhận */
  pool?: string[]
  showAnswer?: boolean
}) {
  const [items, setItems] = useState<string[]>(() => shuffle(words))
  const [placed, setPlaced] = useState<string[]>([])
  const [status, setStatus] = useState<'idle' | 'correct' | 'wrong'>('idle')
  const [over, setOver] = useState(false)

  const accepted = [answer, ...(pool ?? [])].map(normalize)

  const check = () => {
    const ok = accepted.includes(normalize(placed.join(' ')))
    setStatus(ok ? 'correct' : 'wrong')
    onResult(ok)
    if (!ok) setTimeout(() => setPlaced([]), 900)
  }

  return (
    <div className="nnn-arrange-wrap">
      <div
        className={`nnn-arrange-target nnn-slot-${status}`}
        onDragOver={e => {
          e.preventDefault()
          setOver(true)
        }}
        onDragLeave={() => setOver(false)}
        onDrop={e => {
          e.preventDefault()
          setOver(false)
          const t = e.dataTransfer.getData('text/plain')
          if (!t) return
          const idx = items.indexOf(t)
          if (idx === -1) return
          setItems(it => it.filter((_, k) => k !== idx))
          setPlaced(p => [...p, t])
          setStatus('idle')
        }}
        style={{ borderColor: over ? '#3b82f6' : undefined }}
      >
        {placed.length === 0 && <span className="nnn-slot-ph">Kéo từ vào đây theo thứ tự</span>}
        {placed.map((w, i) => (
          <button
            key={`${w}-${i}`}
            className="nnn-chip nnn-chip-btn"
            onClick={() => {
              setPlaced(p => p.filter((_, k) => k !== i))
              setItems(it => [...it, w])
              setStatus('idle')
            }}
          >
            {w}
          </button>
        ))}
      </div>

      <div className="nnn-bank nnn-bank-shuffle">
        {items.map((w, i) => (
          <span
            key={`${w}-${i}`}
            className="nnn-chip"
            draggable={!disabled}
            onDragStart={e => {
              e.dataTransfer.setData('text/plain', w)
              e.dataTransfer.effectAllowed = 'move'
            }}
            onClick={() => {
              setItems(it => it.filter((_, k) => k !== i))
              setPlaced(p => [...p, w])
              setStatus('idle')
            }}
          >
            {w}
          </span>
        ))}
      </div>

      <div className="nnn-row">
        <button
          className="nnn-btn nnn-btn-sm"
          disabled={disabled}
          onClick={() => {
            setItems(shuffle(words))
            setPlaced([])
            setStatus('idle')
          }}
        >
          ↺ Làm lại
        </button>
        <button
          className="nnn-btn nnn-btn-primary nnn-btn-sm"
          onClick={check}
          disabled={disabled || placed.length === 0}
        >
          ✔ Kiểm tra
        </button>
      </div>

      {showAnswer && <AnswerLine label="Đáp án" answer={answer} />}
    </div>
  )
}

// ── Nút phát âm (Web Speech API) ─────────────────────────────
export function AudioButton({ text, src }: { text: string; src?: string }) {
  const [playing, setPlaying] = useState(false)

  const play = () => {
    if (src) {
      const audio = new Audio(src)
      setPlaying(true)
      audio.onended = () => setPlaying(false)
      audio.onerror = () => setPlaying(false)
      void audio.play()
      return
    }
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      alert('Trình duyệt không hỗ trợ phát âm. Vui lòng dùng Chrome/Edge.')
      return
    }
    window.speechSynthesis.cancel()
    const u = new SpeechSynthesisUtterance(text)
    u.lang = 'vi-VN'
    u.rate = 0.9
    setPlaying(true)
    u.onend = () => setPlaying(false)
    u.onerror = () => setPlaying(false)
    window.speechSynthesis.speak(u)
  }

  return (
    <button
      className={`nnn-audio-btn ${playing ? 'is-playing' : ''}`}
      onClick={play}
      title="Nghe"
    >
      {playing ? '⏸' : '🔊'} Nghe
    </button>
  )
}

// ── Dòng đáp án khi được mở ──────────────────────────────────
export function AnswerLine({ label, answer }: { label: string; answer: string }) {
  return (
    <div className="nnn-answer-line">
      <span className="nnn-answer-label">{label}</span>
      <span className="nnn-answer-value">{answer}</span>
    </div>
  )
}
