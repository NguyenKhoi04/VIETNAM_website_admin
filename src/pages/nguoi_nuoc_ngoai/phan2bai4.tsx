// ============================================================
// phan2bai4.tsx – Trang bài tập tổng hợp Phần 2 – Bài 4 (A1)
// Admin xem toàn bộ hoặc từng phần bài tập
// ============================================================
import { useState } from 'react'
import SectionMcq      from './SectionMcq'
import SectionFill     from './SectionFill'
import SectionGrammar  from './SectionGrammar'
import SectionDialogue from './SectionDialogue'
import SectionListening from './SectionListening'
import { useExercise } from './useExercise'
import { P2B4_DATA }   from './exerciseData'

// Các tab xem theo phần
type Tab = 'full' | 'trac-nghiem' | 'dien-tu' | 'ngu-phap' | 'hoi-thoai' | 'nghe'

const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: 'full',         label: 'Toàn bộ bài',     icon: '📖' },
  { id: 'trac-nghiem',  label: 'Trắc nghiệm',      icon: '🔡' },
  { id: 'dien-tu',      label: 'Điền từ',          icon: '✏️' },
  { id: 'ngu-phap',     label: 'Ngữ pháp',         icon: '📋' },
  { id: 'hoi-thoai',    label: 'Hội thoại',        icon: '💬' },
  { id: 'nghe',         label: 'Nghe & Điền từ',   icon: '🎧' },
]

interface Phan2Bai4Props {
  /** Nếu truyền vào thì chỉ hiển thị tab đó */
  defaultTab?: Tab
}

export default function Phan2Bai4({ defaultTab = 'full' }: Phan2Bai4Props) {
  const [tab, setTab] = useState<Tab>(defaultTab)

  // Mỗi section dùng bộ chấm điểm riêng
  const mcqApi      = useExercise(P2B4_DATA.mcq.map(q => q.id))
  const fillApi     = useExercise(P2B4_DATA.fill.map(q => q.id))
  const grammarApi  = useExercise(P2B4_DATA.grammar.map(q => q.id))
  const dialogueApi = useExercise(P2B4_DATA.dialogue.map(q => q.id))
  const listenApi   = useExercise(P2B4_DATA.listening.map(q => q.id))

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
          <h2 className="nnn-page-title">📘 Phần 2 – Bài 4 <span className="nnn-level-badge">A1</span></h2>
          <p className="nnn-page-desc">
            Bài tập tổng hợp: trắc nghiệm · điền từ · ngữ pháp · hội thoại · nghe – điền từ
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
          🎉 Chúc mừng bạn đúng hết 1 bài học – Phần 2 Bài 4!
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
          <SectionMcq questions={P2B4_DATA.mcq} api={mcqApi} />
        )}
        {(tab === 'full' || tab === 'dien-tu') && (
          <SectionFill questions={P2B4_DATA.fill} api={fillApi} />
        )}
        {(tab === 'full' || tab === 'ngu-phap') && (
          <SectionGrammar questions={P2B4_DATA.grammar} api={grammarApi} />
        )}
        {(tab === 'full' || tab === 'hoi-thoai') && (
          <SectionDialogue questions={P2B4_DATA.dialogue} api={dialogueApi} />
        )}
        {(tab === 'full' || tab === 'nghe') && (
          <SectionListening questions={P2B4_DATA.listening} api={listenApi} />
        )}
      </div>
    </div>
  )
}
