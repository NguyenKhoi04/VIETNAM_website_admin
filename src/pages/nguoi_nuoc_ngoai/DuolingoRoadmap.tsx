// ============================================================================
// DuolingoRoadmap.tsx – Bản đồ lộ trình dạng DÂY LEO NÚI (Mountain Climbing Trail)
// Uốn lượn ziczac dạng ngang: Trái -> Phải -> Vòng lên Trái -> Phải -> Lên Đỉnh Núi
// Có dây thừng/dây cáp nối các trạm, độ cao chân núi đến đỉnh núi 🏆
// Tiêu đề tiếng Việt: font 20px in hoa, Tiêu đề tiếng Anh: font 13px in nghiêng
// ============================================================================
import React from 'react'
import './nguoi_nuoc_ngoai_admin.css'

export interface RoadmapLesson {
  id: number
  ma_bai: string
  so_bai?: number
  ten_bai_vn: string
  ten_bai_en: string
  mo_ta_vn?: string
  mo_ta_en?: string
  cap_do: string
  trang_thai: number
  roadmap_x?: number
  roadmap_y?: number
  bai_tap_route?: string
}

interface DuolingoRoadmapProps {
  partTitle: string
  partSubTitle: string
  lessons: RoadmapLesson[]
  onOpenSkills: (lesson: RoadmapLesson) => void
  onOpenComprehensiveQuiz: () => void
  onEditLesson?: (lesson: RoadmapLesson) => void
}

export default function DuolingoRoadmap({
  partTitle,
  partSubTitle,
  lessons,
  onOpenSkills,
  onOpenComprehensiveQuiz,
  onEditLesson,
}: DuolingoRoadmapProps) {
  // Sắp xếp bài học theo thứ tự 1 -> 2 -> 3 -> 4
  const sortedLessons = [...lessons].sort((a, b) => {
    const numA = a.so_bai || parseInt(a.ma_bai.replace(/\D/g, ''), 10) || 1
    const numB = b.so_bai || parseInt(b.ma_bai.replace(/\D/g, ''), 10) || 1
    return numA - numB
  })

  // Cấu hình trạm dừng leo núi: Độ cao & Màu sắc & Icon
  const stationMetadata = [
    { altitude: '100m - Chân núi', icon: '🧗', circleClass: 'mountain-stone-green', flag: '🚩 Trạm 1' },
    { altitude: '450m - Vách dốc', icon: '🎒', circleClass: 'mountain-stone-cyan', flag: '🚩 Trạm 2' },
    { altitude: '900m - Đèo mây', icon: '⭐', circleClass: 'mountain-stone-purple', flag: '🚩 Trạm 3' },
    { altitude: '1350m - Chạm đỉnh', icon: '🔥', circleClass: 'mountain-stone-amber', flag: '🚩 Trạm 4' },
  ]

  return (
    <div className="mountain-trail-container">
      {/* ── BANNER ĐỈNH NÚI / TIÊU ĐỀ ── */}
      <div className="mountain-header-banner">
        <div className="mountain-badge-tag">
          🧗 LỘ TRÌNH LEO NÚI CHINH PHỤC TIẾNG VIỆT
        </div>
        <h2 className="mountain-main-title">{partTitle}</h2>
        <div className="mountain-sub-title">{partSubTitle}</div>
      </div>

      {/* ── KHUNG LEO NÚI VỚI DÂY THỪNG ZIGZAG ── */}
      <div className="mountain-slope-area">
        {/* SVG DÂY LEO NÚI NỐI CÁC TRẠM (Rope Path connecting stations) */}
        <svg
          className="mountain-rope-svg"
          viewBox="0 0 800 1000"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            {/* Gradient dây thừng */}
            <linearGradient id="ropeGradient" x1="0%" y1="100%" x2="0%" y2="0%">
              <stop offset="0%" stopColor="#10b981" />
              <stop offset="35%" stopColor="#06b6d4" />
              <stop offset="70%" stopColor="#8b5cf6" />
              <stop offset="100%" stopColor="#f59e0b" />
            </linearGradient>

            <filter id="ropeShadow" x="-10%" y="-10%" width="120%" height="120%">
              <feDropShadow dx="0" dy="8" stdDeviation="5" floodOpacity="0.18" />
            </filter>
          </defs>

          {/* Đường bóng đổ của dây */}
          <path
            d="M 190 890 C 400 890, 420 680, 610 680 C 420 680, 380 470, 190 470 C 400 470, 420 260, 610 260 C 520 260, 470 90, 400 90"
            fill="none"
            stroke="rgba(0,0,0,0.12)"
            strokeWidth="14"
            strokeLinecap="round"
          />

          {/* Sợi dây chính (Rope Base) */}
          <path
            d="M 190 890 C 400 890, 420 680, 610 680 C 420 680, 380 470, 190 470 C 400 470, 420 260, 610 260 C 520 260, 470 90, 400 90"
            fill="none"
            stroke="url(#ropeGradient)"
            strokeWidth="10"
            strokeLinecap="round"
            filter="url(#ropeShadow)"
          />

          {/* Họa tiết xoắn dây thừng leo núi (Dotted Rope Core) */}
          <path
            d="M 190 890 C 400 890, 420 680, 610 680 C 420 680, 380 470, 190 470 C 400 470, 420 260, 610 260 C 520 260, 470 90, 400 90"
            fill="none"
            stroke="#ffffff"
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray="14 12"
            opacity="0.85"
          />
        </svg>

        {/* ── 1. ĐỈNH NÚI: CÚP VÀNG BÀI TẬP TỔNG HỢP (TOP SUMMIT) ── */}
        <div className="mountain-summit-box">
          <div className="mountain-trophy-badge">🏆</div>
          <div className="mountain-summit-flag">🏔️ ĐỈNH FANSIPAN - 1500m</div>
          <div className="mountain-summit-title">
            CHẶNG CUỐI: BÀI TẬP TỔNG HỢP
          </div>
          <div className="mountain-summit-subtitle">
            Comprehensive Skills Review (50 câu hỏi đánh giá)
          </div>
          <button
            className="nnn-btn nnn-btn-primary mountain-summit-btn"
            onClick={onOpenComprehensiveQuiz}
          >
            📝 Chinh Phục Ngân Hàng Bài Tập Tổng Hợp
          </button>
        </div>

        {/* ── 2. CÁC TRẠM LEO NÚI UỐN LƯỢN DẠNG NGANG (BOTTOM-UP) ── */}
        {/*
            Thứ tự từ dưới lên:
            Tầng 1 (Chân núi): Trái -> Phải (Bài 1)
            Tầng 2: Vòng qua Phải (Bài 2)
            Tầng 3: Kéo vòng về Trái (Bài 3)
            Tầng 4: Vòng qua Phải (Bài 4)
            Tầng 5: Lên Đỉnh Núi ở chính giữa (Cúp Vàng)
        */}
        <div className="mountain-stations-list">
          {/* TRẠM 4 (Bài 4): Nằm bên PHẢI */}
          {sortedLessons[3] && (
            <div className="mountain-row align-right">
              <StationNode
                lesson={sortedLessons[3]}
                lessonIndex={4}
                meta={stationMetadata[3]}
                isRightSide={true}
                onOpenSkills={onOpenSkills}
                onEditLesson={onEditLesson}
              />
            </div>
          )}

          {/* TRẠM 3 (Bài 3): Kéo vòng về bên TRÁI */}
          {sortedLessons[2] && (
            <div className="mountain-row align-left">
              <StationNode
                lesson={sortedLessons[2]}
                lessonIndex={3}
                meta={stationMetadata[2]}
                isRightSide={false}
                onOpenSkills={onOpenSkills}
                onEditLesson={onEditLesson}
              />
            </div>
          )}

          {/* TRẠM 2 (Bài 2): Kéo vòng sang bên PHẢI */}
          {sortedLessons[1] && (
            <div className="mountain-row align-right">
              <StationNode
                lesson={sortedLessons[1]}
                lessonIndex={2}
                meta={stationMetadata[1]}
                isRightSide={true}
                onOpenSkills={onOpenSkills}
                onEditLesson={onEditLesson}
              />
            </div>
          )}

          {/* TRẠM 1 (Bài 1 - Xuất phát chân núi): Nằm bên TRÁI */}
          {sortedLessons[0] && (
            <div className="mountain-row align-left">
              <StationNode
                lesson={sortedLessons[0]}
                lessonIndex={1}
                meta={stationMetadata[0]}
                isRightSide={false}
                onOpenSkills={onOpenSkills}
                onEditLesson={onEditLesson}
              />
            </div>
          )}
        </div>

        {/* Chân núi (Base Camp) xuất phát */}
        <div className="mountain-base-camp-tag">
          ⛺ CHÂN NÚI XUẤT PHÁT (BASE CAMP - 0M) ➔ BẮT ĐẦU LEO NÚI
        </div>
      </div>
    </div>
  )
}

/**
 * Component hiển thị 1 trạm leo núi (Station Node)
 * Gồm nốt tròn leo núi 3D và thẻ bài học: Tiêu đề font 20px, Tiếng Anh font 13px
 */
function StationNode({
  lesson,
  lessonIndex,
  meta,
  isRightSide,
  onOpenSkills,
  onEditLesson,
}: {
  lesson: RoadmapLesson
  lessonIndex: number
  meta: { altitude: string; icon: string; circleClass: string; flag: string }
  isRightSide: boolean
  onOpenSkills: (lesson: RoadmapLesson) => void
  onEditLesson?: (lesson: RoadmapLesson) => void
}) {
  return (
    <div className={`mountain-station-card ${isRightSide ? 'flex-row-reverse' : ''}`}>
      {/* Nút 3D Tròn Neo Dây Thừng (Carabiner Stone) */}
      <div className="mountain-anchor-wrapper">
        <button
          className="mountain-stone-btn"
          title={`Trạm ${lessonIndex}: Bấm mở 6 kỹ năng của ${lesson.ten_bai_vn}`}
          onClick={() => onOpenSkills(lesson)}
        >
          <div className={`mountain-stone-circle ${meta.circleClass}`}>
            <span className="mountain-stone-icon">{meta.icon}</span>
            <span className="mountain-station-number">{lessonIndex}</span>
          </div>
        </button>
        <span className="mountain-altitude-chip">{meta.altitude}</span>
      </div>

      {/* Thẻ thông tin bài học: Tên VN font 20px, Tên EN font 13px */}
      <div className="mountain-info-panel">
        <div className="mountain-panel-top">
          <span className="mountain-flag-label">{meta.flag}</span>
          <span className="nnn-level-badge">{lesson.cap_do}</span>
          <span className="mountain-skills-count">🎯 6 Kỹ năng</span>
        </div>

        {/* Tên tiếng Việt: Font 20px in hoa */}
        <div className="mountain-title-vn">
          {lesson.ten_bai_vn}
        </div>

        {/* Tên tiếng Anh: Font 13px in nghiêng */}
        {lesson.ten_bai_en && (
          <div className="mountain-title-en">
            {lesson.ten_bai_en}
          </div>
        )}

        {/* Mô tả trọng tâm / tình huống */}
        {lesson.mo_ta_vn && (
          <div className="mountain-desc-text">
            {lesson.mo_ta_vn}
          </div>
        )}

        {/* Nút hành động Admin */}
        <div className="mountain-actions-row">
          <button
            className="nnn-btn nnn-btn-sm nnn-btn-primary"
            onClick={() => onOpenSkills(lesson)}
          >
            🎯 Quản lý 6 Kỹ năng
          </button>
          {onEditLesson && (
            <button
              className="nnn-btn nnn-btn-sm"
              onClick={() => onEditLesson(lesson)}
              title="Chỉnh sửa bài học"
            >
              ✏️ Sửa bài
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
