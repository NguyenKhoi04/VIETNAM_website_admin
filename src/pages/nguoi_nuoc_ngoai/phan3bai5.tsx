// ============================================================
// phan3bai5.tsx – Trang bài tập tổng hợp Phần 3 – Bài 5 (A2)
// Admin xem toàn bộ hoặc từng phần bài tập
// ============================================================
import { useState } from 'react'
import SectionMcq       from './SectionMcq'
import SectionFill      from './SectionFill'
import SectionGrammar   from './SectionGrammar'
import SectionDialogue  from './SectionDialogue'
import SectionListening from './SectionListening'
import { useExercise }  from './useExercise'
import { P3B5_DATA }    from './exerciseData'

type Tab = 'full' | 'trac-nghiem' | 'dien-tu' | 'ngu-phap' | 'hoi-thoai' | 'nghe'

const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: 'full',         label: 'Toàn bộ bài',     icon: '📖' },
  { id: 'trac-nghiem',  label: 'Trắc nghiệm',      icon: '🔡' },
  { id: 'dien-tu',      label: 'Điền từ',          icon: '✏️' },
  { id: 'ngu-phap',     label: 'Ngữ pháp',         icon: '📋' },
  { id: 'hoi-thoai',    label: 'Hội thoại',        icon: '💬' },
  { id: 'nghe',         label: 'Nghe & Điền từ',   icon: '🎧' },
]

interface Phan3Bai5Props {
  defaultTab?: Tab
}

export default function Phan3Bai5({ defaultTab = 'full' }: Phan3Bai5Props) {
  const [tab, setTab] = useState<Tab>(defaultTab)

  const mcqApi      = useExercise(P3B5_DATA.mcq.map(q => q.id))
  const fillApi     = useExercise(P3B5_DATA.fill.map(q => q.id))
  const grammarApi  = useExercise(P3B5_DATA.grammar.map(q => q.id))
  const dialogueApi = useExercise(P3B5_DATA.dialogue.map(q => q.id))
  const listenApi   = useExercise(P3B5_DATA.listening.map(q => q.id))

  const resetAll = () => {
    mcqApi.resetAll()
    fillApi.resetAll()
    grammarApi.resetAll()
    dialogueApi.resetAll()
    listenApi.resetAll()
  }

  const totalSolved =
    mcqApi.solvedCount + fillApi.solvedCount +
    grammarApi.solvedCount + dialogueApi.solvedCount + listenApi.solvedCount

  const totalQuestions =
    mcqApi.total + fillApi.total +
    grammarApi.total + dialogueApi.total + listenApi.total

  const allDone = totalSolved === totalQuestions && totalQuestions > 0

  return (
    <div className="nnn-page">
      {/* ── Header ── */}
      <div className="nnn-page-header">
        <div>
          <h2 className="nnn-page-title">📗 Phần 3 – Bài 5 <span className="nnn-level-badge nnn-level-a2">A2</span></h2>
          <p className="nnn-page-desc">
            Bài tập tổng hợp nâng cao: trắc nghiệm · điền từ · ngữ pháp · hội thoại · nghe – điền từ
          </p>
        </div>
        <div className="nnn-page-actions">
          <span className="nnn-progress-text">{totalSolved}/{totalQuestions} câu đúng</span>
          <button className="nnn-btn nnn-btn-sm" onClick={resetAll}>↺ Làm lại</button>
        </div>
      </div>

      {/* ── Thanh tiến độ ── */}
      <div className="nnn-progress-bar">
        <div
          className="nnn-progress-fill"
          style={{ width: `${totalQuestions ? (totalSolved / totalQuestions) * 100 : 0}%` }}
        />
      </div>

      {/* ── Chúc mừng ── */}
      {allDone && (
        <div className="nnn-congrats">
          🎉 Chúc mừng bạn đúng hết 1 bài học – Phần 3 Bài 5!
        </div>
      )}

      {/* ── Tabs ── */}
      <div className="nnn-tabs">
        {TABS.map(t => (
          <button
            key={t.id}
            className={`nnn-tab ${tab === t.id ? 'is-active' : ''}`}
            onClick={() => setTab(t.id)}
          >
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {/* ── Nội dung theo tab ── */}
      <div className="nnn-tab-body">
        {(tab === 'full' || tab === 'trac-nghiem') && (
          <SectionMcq questions={P3B5_DATA.mcq} api={mcqApi} />
        )}
        {(tab === 'full' || tab === 'dien-tu') && (
          <SectionFill questions={P3B5_DATA.fill} api={fillApi} />
        )}
        {(tab === 'full' || tab === 'ngu-phap') && (
          <SectionGrammar questions={P3B5_DATA.grammar} api={grammarApi} />
        )}
        {(tab === 'full' || tab === 'hoi-thoai') && (
          <SectionDialogue questions={P3B5_DATA.dialogue} api={dialogueApi} />
        )}
        {(tab === 'full' || tab === 'nghe') && (
          <SectionListening questions={P3B5_DATA.listening} api={listenApi} />
        )}
      </div>
    </div>
  )
}
