// ============================================================
// SectionMcq.tsx – 1.1 Bài tập trắc nghiệm (A/B/C/D/E)
//   Gồm: Từ vựng – Ngữ pháp – Phát âm/Thanh điệu
//   Sai → tô đỏ chét và bắt làm lại tới khi đúng
// ============================================================
import { McqQuestion, Option } from './types'
import { ExerciseApi } from './useExercise'

export default function SectionMcq({
  questions,
  api,
}: {
  questions: McqQuestion[]
  api: ExerciseApi
}) {
  return (
    <section className="nnn-section">
      <header className="nnn-section-head">
        <h3>1.1. Trắc nghiệm (A/B/C/D/E)</h3>
        <span className="nnn-badge">Từ vựng · Ngữ pháp · Phát âm – Thanh điệu</span>
      </header>

      {questions.map((q, qi) => (
        <McqItem key={q.id} index={qi} q={q} api={api} />
      ))}
    </section>
  )
}

function McqItem({
  q,
  index,
  api,
}: {
  q: McqQuestion
  index: number
  api: ExerciseApi
}) {
  const result = api.results[q.id]
  const solved = !!result?.correct
  const wrong = !!result && !result.correct
  const showAnswer = api.showAnswers

  const pick = (opt: Option) => {
    // Đã đúng thì khoá lại, không cho đổi nữa
    if (solved) return
    api.grade(q.id, opt.key === q.answer, `Đáp án đúng: ${q.answer}. ${q.explain ?? ''}`)
  }

  return (
    <div
      className={`nnn-card ${wrong ? 'is-wrong-card' : ''} ${solved ? 'is-correct-card' : ''}`}
    >
      <div className="nnn-q-head">
        <span className="nnn-q-index">Câu {index + 1}</span>
        <span className="nnn-chip-tag">{q.group}</span>
        {solved && <span className="nnn-ok">✔ Đúng</span>}
      </div>

      <p className="nnn-question">{q.question}</p>

      <div className="nnn-options">
        {q.options.map(opt => {
          const isChosen = result && !result.correct
          const cls = [
            'nnn-option',
            solved && opt.key === q.answer ? 'is-correct' : '',
            wrong && isChosen ? 'is-wrong' : '',
            solved ? 'is-locked' : '',
          ]
            .filter(Boolean)
            .join(' ')

          return (
            <button
              key={opt.key}
              className={cls}
              onClick={() => pick(opt)}
              disabled={solved}
              title={solved ? 'Đã trả lời đúng' : 'Chọn đáp án này'}
            >
              <span className="nnn-option-key">{opt.key}</span>
              <span className="nnn-option-text">{opt.text}</span>
            </button>
          )
        })}
      </div>

      {wrong && (
        <div className="nnn-feedback nnn-feedback-error">
          ❌ Sai rồi! Hãy chọn lại cho đến khi đúng.
        </div>
      )}

      {showAnswer && (
        <div className="nnn-feedback nnn-feedback-answer">
          <strong>Đáp án:</strong> {q.answer}
          {q.explain ? ` — ${q.explain}` : ''}
        </div>
      )}
    </div>
  )
}
