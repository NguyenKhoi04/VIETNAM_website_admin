// ============================================================================
// QuanLyChuongTrinhNN.tsx – Quản lý Chương trình học Người nước ngoài (Admin)
// Bao gồm 3 Phần:
//   • Phần 1: Ngữ âm và chữ viết (4 Bài)
//   • Phần 2: Luyện phát âm (4 Bài - Thêm/Sửa/Xóa bài học)
//   • Phần 3: Bài học theo chủ đề (4 Chủ đề - Thêm/Sửa/Xóa chủ đề)
// Mỗi bài đều có 6 kỹ năng con. Lộ trình vẽ từ dưới lên thiết kế game như Duolingo.
// Tiêu đề font 20px in hoa, phụ đề tiếng Anh font 13px in nghiêng.
// ============================================================================
import React, { useState, useEffect } from 'react'
import { API_ENDPOINTS } from '../../../config/apiConfig'
import DuolingoRoadmap, { RoadmapLesson } from '../DuolingoRoadmap'
import SixSkillsManagerModal from '../SixSkillsManagerModal'
import '../nguoi_nuoc_ngoai_admin.css'
import PaginationBar, { sortDescByKey } from '../../../components/PaginationBar'

export type PartKey = 'ngu_am' | 'phat_am' | 'chu_de'
export type ViewMode = 'roadmap' | 'table'

interface QuanLyChuongTrinhNNProps {
  initialPart?: PartKey
  onNavigateQuiz?: (routeId: string) => void
}

export default function QuanLyChuongTrinhNN({
  initialPart = 'chu_de',
  onNavigateQuiz,
}: QuanLyChuongTrinhNNProps) {
  const [currentPart, setCurrentPart] = useState<PartKey>(initialPart)
  const [viewMode, setViewMode] = useState<ViewMode>('roadmap')
  const [lessons, setLessons] = useState<RoadmapLesson[]>([])
  const [page, setPage] = useState(1)
  const pageSize = 5
  const [loading, setLoading] = useState(false)

  // Modals
  const [selectedLessonForSkills, setSelectedLessonForSkills] = useState<RoadmapLesson | null>(null)
  const [createModalOpen, setCreateModalOpen] = useState(false)
  const [editModalOpen, setEditModalOpen] = useState(false)
  const [deleteModalOpen, setDeleteModalOpen] = useState(false)
  const [activeItem, setActiveItem] = useState<RoadmapLesson | null>(null)

  // Form State
  const [form, setForm] = useState({
    ma_bai: '',
    bo_bai: 1,
    so_bai: 1,
    ten_bai_vn: '',
    ten_bai_en: '',
    mo_ta_vn: '',
    mo_ta_en: '',
    cap_do: 'A1',
    thu_tu: 1,
    trang_thai: 1,
    roadmap_x: 50,
    roadmap_y: 50,
  })

  // Dữ liệu mặc định 4 bài cho từng phần nếu database trống
  const getDefaultLessonsForPart = (part: PartKey): RoadmapLesson[] => {
    if (part === 'chu_de') {
      return [
        {
          id: 1,
          ma_bai: 'C001',
          so_bai: 1,
          ten_bai_vn: 'BÀI 1: XIN LỖI, ANH TÊN GÌ?',
          ten_bai_en: 'Excuse me, what is your name?',
          mo_ta_vn: 'Hỏi tên, chào hỏi xã giao lần đầu gặp gỡ',
          mo_ta_en: 'Greetings & introductions in polite tone',
          cap_do: 'A1',
          trang_thai: 1,
          roadmap_x: 50,
          roadmap_y: 10,
        },
        {
          id: 2,
          ma_bai: 'C002',
          so_bai: 2,
          ten_bai_vn: 'BÀI 2: CÔ LÀ NGƯỜI NƯỚC NÀO?',
          ten_bai_en: 'Where are you from?',
          mo_ta_vn: 'Hỏi quê quán, quốc tịch và giới thiệu bản thân',
          mo_ta_en: 'Nationality, countries and origins',
          cap_do: 'A1',
          trang_thai: 1,
          roadmap_x: 30,
          roadmap_y: 35,
        },
        {
          id: 3,
          ma_bai: 'C003',
          so_bai: 3,
          ten_bai_vn: 'BÀI 3: BẠN LÀM NGHỀ GÌ?',
          ten_bai_en: 'What do you do?',
          mo_ta_vn: 'Hỏi về nghề nghiệp, công việc và chức vụ',
          mo_ta_en: 'Jobs, occupations and work places',
          cap_do: 'A1',
          trang_thai: 1,
          roadmap_x: 70,
          roadmap_y: 60,
        },
        {
          id: 4,
          ma_bai: 'C004',
          so_bai: 4,
          ten_bai_vn: 'BÀI 4: BẠN Ở ĐÂU?',
          ten_bai_en: 'Where do you live?',
          mo_ta_vn: 'Hỏi địa chỉ, nơi cư trú, thành phố và khách sạn',
          mo_ta_en: 'Addresses, accommodations and locations',
          cap_do: 'A1',
          trang_thai: 1,
          roadmap_x: 50,
          roadmap_y: 85,
        },
      ]
    }
    if (part === 'phat_am') {
      return [
        {
          id: 201,
          ma_bai: 'P201',
          so_bai: 1,
          ten_bai_vn: 'BÀI 1: NGUYÊN ÂM ĐƠN VÀ NGUYÊN ÂM ĐÔI',
          ten_bai_en: 'Single & Diphthong Vowels',
          mo_ta_vn: 'Luyện mở rộng môi, hẹp môi và phát âm nguyên âm',
          mo_ta_en: 'Mouth shapes and vowel sounds',
          cap_do: 'A1',
          trang_thai: 1,
          roadmap_x: 50,
          roadmap_y: 10,
        },
        {
          id: 202,
          ma_bai: 'P202',
          so_bai: 2,
          ten_bai_vn: 'BÀI 2: PHỤ ÂM ĐƠN VÀ PHỤ ÂM KÉP',
          ten_bai_en: 'Single & Double Consonants',
          mo_ta_vn: 'Phát âm chuẩn tr/ch, d/đ, s/x, r/g và bật hơi',
          mo_ta_en: 'Consonant position and airflow',
          cap_do: 'A1',
          trang_thai: 1,
          roadmap_x: 30,
          roadmap_y: 35,
        },
        {
          id: 203,
          ma_bai: 'P203',
          so_bai: 3,
          ten_bai_vn: 'BÀI 3: HỆ THỐNG 6 THANH ĐIỆU TIẾNG VIỆT',
          ten_bai_en: '6 Vietnamese Tones',
          mo_ta_vn: 'Thanh Ngang, Huyền, Sắc, Hỏi, Ngã, Nặng',
          mo_ta_en: 'Pitch heights and contour control',
          cap_do: 'A1',
          trang_thai: 1,
          roadmap_x: 70,
          roadmap_y: 60,
        },
        {
          id: 204,
          ma_bai: 'P204',
          so_bai: 4,
          ten_bai_vn: 'BÀI 4: VẦN GHÉP VÀ CÁC PHỤ ÂM CUỐI',
          ten_bai_en: 'Final Consonants & Rhymes',
          mo_ta_vn: 'Khép môi -m, -p; đầu lưỡi -n, -t; ngậm họng -ng, -c',
          mo_ta_en: 'Ending sounds and closing mouth',
          cap_do: 'A1',
          trang_thai: 1,
          roadmap_x: 50,
          roadmap_y: 85,
        },
      ]
    }
    // Phần 1: Ngữ âm và chữ viết
    return [
      {
        id: 101,
        ma_bai: 'P101',
        so_bai: 1,
        ten_bai_vn: 'BÀI 1: BẢNG CHỮ CÁI TIẾNG VIỆT',
        ten_bai_en: 'Vietnamese Alphabet & Basic Letters',
        mo_ta_vn: '29 chữ cái tiếng Việt và cách gọi tên chữ cái',
        mo_ta_en: '29 alphabet letters and naming sounds',
        cap_do: 'A1',
        trang_thai: 1,
        roadmap_x: 50,
        roadmap_y: 10,
      },
      {
        id: 102,
        ma_bai: 'P102',
        so_bai: 2,
        ten_bai_vn: 'BÀI 2: PHỤ ÂM ĐẦU VÀ CÁCH GHÉP VẦN',
        ten_bai_en: 'Initial Consonants & Syllable Building',
        mo_ta_vn: 'Cách ghép phụ âm đầu với nguyên âm thành tiếng',
        mo_ta_en: 'Combining consonants with vowels',
        cap_do: 'A1',
        trang_thai: 1,
        roadmap_x: 30,
        roadmap_y: 35,
      },
      {
        id: 103,
        ma_bai: 'P103',
        so_bai: 3,
        ten_bai_vn: 'BÀI 3: THANH ĐIỆU VÀ QUY TẮC ĐÁNH DẤU',
        ten_bai_en: 'Tone Marks Placement & Rules',
        mo_ta_vn: 'Vị trí đặt dấu thanh trên nguyên âm chính',
        mo_ta_en: 'Where to place tone accents on vowels',
        cap_do: 'A1',
        trang_thai: 1,
        roadmap_x: 70,
        roadmap_y: 60,
      },
      {
        id: 104,
        ma_bai: 'P104',
        so_bai: 4,
        ten_bai_vn: 'BÀI 4: QUY TẮC CHÍNH TẢ VÀ VIẾT HOA',
        ten_bai_en: 'Basic Spelling & Capitalization Rules',
        mo_ta_vn: 'Phân biệt k/c/q, g/gh, ng/ngh và tên riêng',
        mo_ta_en: 'Spelling rules for tricky letters',
        cap_do: 'A1',
        trang_thai: 1,
        roadmap_x: 50,
        roadmap_y: 85,
      },
    ]
  }

  // Tải danh sách bài học từ API backend
  const fetchLessons = () => {
    setLoading(true)
    fetch(`${API_ENDPOINTS.BAI_HOC_NN}?loai_phan=${currentPart}`)
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data) && data.length > 0) {
          setLessons(data)
        } else {
          setLessons(getDefaultLessonsForPart(currentPart))
        }
      })
      .catch(() => {
        setLessons(getDefaultLessonsForPart(currentPart))
      })
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    setPage(1)
    fetchLessons()
  }, [currentPart])

  const roadmapLessons = [...lessons].sort(
    (a: any, b: any) => Number(a.thu_tu ?? a.id ?? 0) - Number(b.thu_tu ?? b.id ?? 0)
  )
  const tableLessons = sortDescByKey(lessons, 'id')
  const totalPages = Math.max(1, Math.ceil(tableLessons.length / pageSize))
  const safePage = Math.min(Math.max(1, page), totalPages)
  const pagedTableLessons = tableLessons.slice((safePage - 1) * pageSize, safePage * pageSize)

  // Toggle trạng thái kích hoạt bài học
  const toggleStatus = async (item: RoadmapLesson) => {
    const nextStatus = item.trang_thai === 1 ? 0 : 1
    try {
      await fetch(`${API_ENDPOINTS.BAI_HOC_NN}/${item.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ trang_thai: nextStatus }),
      })
    } catch {}

    setLessons(prev =>
      prev.map(l => (l.id === item.id ? { ...l, trang_thai: nextStatus } : l))
    )
  }

  // Mở modal thêm bài học / chủ đề mới
  const handleOpenCreate = () => {
    const nextNum = lessons.length + 1
    const prefix = currentPart === 'chu_de' ? 'C00' : currentPart === 'phat_am' ? 'P20' : 'P10'
    const code = `${prefix}${nextNum}`
    const labelPrefix = currentPart === 'chu_de' ? `CHỦ ĐỀ ${nextNum}` : `BÀI ${nextNum}`

    setForm({
      ma_bai: code,
      bo_bai: 1,
      so_bai: nextNum,
      ten_bai_vn: `${labelPrefix}: `,
      ten_bai_en: '',
      mo_ta_vn: '',
      mo_ta_en: '',
      cap_do: 'A1',
      thu_tu: nextNum,
      trang_thai: 1,
      roadmap_x: 50,
      roadmap_y: 50,
    })
    setCreateModalOpen(true)
  }

  // Lưu thêm bài học / chủ đề
  const handleSaveCreate = async () => {
    if (!form.ten_bai_vn.trim() || !form.ma_bai.trim()) {
      alert('Vui lòng nhập mã bài và tên tiếng Việt!')
      return
    }

    try {
      const res = await fetch(API_ENDPOINTS.BAI_HOC_NN, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          loai_phan: currentPart,
          ...form,
        }),
      })
      const result = await res.json()
      const newLesson: RoadmapLesson = {
        id: result.id || Date.now(),
        ...form,
      }
      setLessons(prev => [...prev, newLesson])
    } catch {
      const newLesson: RoadmapLesson = {
        id: Date.now(),
        ...form,
      }
      setLessons(prev => [...prev, newLesson])
    }

    setCreateModalOpen(false)
  }

  // Mở modal chỉnh sửa
  const handleOpenEdit = (item: RoadmapLesson) => {
    setActiveItem(item)
    setForm({
      ma_bai: item.ma_bai,
      bo_bai: 1,
      so_bai: item.so_bai || 1,
      ten_bai_vn: item.ten_bai_vn,
      ten_bai_en: item.ten_bai_en || '',
      mo_ta_vn: item.mo_ta_vn || '',
      mo_ta_en: item.mo_ta_en || '',
      cap_do: item.cap_do || 'A1',
      thu_tu: item.so_bai || 1,
      trang_thai: item.trang_thai,
      roadmap_x: item.roadmap_x || 50,
      roadmap_y: item.roadmap_y || 50,
    })
    setEditModalOpen(true)
  }

  // Lưu chỉnh sửa
  const handleSaveEdit = async () => {
    if (!activeItem) return
    try {
      await fetch(`${API_ENDPOINTS.BAI_HOC_NN}/${activeItem.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
    } catch {}

    setLessons(prev =>
      prev.map(l => (l.id === activeItem.id ? { ...l, ...form } : l))
    )
    setEditModalOpen(false)
  }

  // Xác nhận xóa
  const handleConfirmDelete = async () => {
    if (!activeItem) return
    try {
      await fetch(`${API_ENDPOINTS.BAI_HOC_NN}/${activeItem.id}`, {
        method: 'DELETE',
      })
    } catch {}

    setLessons(prev => prev.filter(l => l.id !== activeItem.id))
    setDeleteModalOpen(false)
  }

  // Tiêu đề & mô tả của Phần hiện tại
  const partInfo = {
    ngu_am: {
      title: 'Phần 1: Ngữ âm và Chữ viết',
      sub: 'Vietnamese Phonetics & Alphabet Writing',
      desc: 'Bảng chữ cái 29 ký tự, nguyên âm đơn, phụ âm đầu, cách ghép vần và quy tắc chính tả',
      icon: '🔤',
      quizRoute: 'nnn-p2b4-full',
    },
    phat_am: {
      title: 'Phần 2: Luyện phát âm',
      sub: 'Vietnamese Pronunciation Mastery',
      desc: 'Luyện phát âm chuẩn nguyên âm, phụ âm, 6 thanh điệu, cao độ và âm cuối tiếng Việt',
      icon: '🗣️',
      quizRoute: 'nnn-p2b4-full',
    },
    chu_de: {
      title: 'Phần 3: Bài học theo chủ đề',
      sub: 'Real-Life Thematic Vietnamese Lessons',
      desc: 'Các chủ đề giao tiếp đời sống: Chào hỏi, Quê quán, Nghề nghiệp, Nơi ở, Mua sắm, Ẩm thực...',
      icon: '🎯',
      quizRoute: 'nnn-p3b5-full',
    },
  }[currentPart]

  return (
    <div className="nnn-admin-container">
      {/* ── 3 LỰA CHỌN PHÂN VÙNG: PHẦN 1, PHẦN 2, PHẦN 3 ── */}
      <div className="nnn-part-selector">
        {/* Lựa chọn 1: Phần 1 */}
        <div
          className={`nnn-part-card ${currentPart === 'ngu_am' ? 'is-active' : ''}`}
          onClick={() => setCurrentPart('ngu_am')}
        >
          <div className="nnn-part-icon">🔤</div>
          <div>
            <div className="nnn-part-title-vn">Phần 1: Ngữ âm & Chữ viết</div>
            <div className="nnn-part-title-en">Phonetics & Alphabet Writing (4 Bài)</div>
          </div>
        </div>

        {/* Lựa chọn 2: Phần 2 */}
        <div
          className={`nnn-part-card ${currentPart === 'phat_am' ? 'is-active' : ''}`}
          onClick={() => setCurrentPart('phat_am')}
        >
          <div className="nnn-part-icon" style={{ background: 'rgba(59, 130, 246, 0.15)', color: '#2563eb' }}>🗣️</div>
          <div>
            <div className="nnn-part-title-vn">Phần 2: Luyện phát âm</div>
            <div className="nnn-part-title-en">Pronunciation Training (4 Bài)</div>
          </div>
        </div>

        {/* Lựa chọn 3: Phần 3 */}
        <div
          className={`nnn-part-card ${currentPart === 'chu_de' ? 'is-active' : ''}`}
          onClick={() => setCurrentPart('chu_de')}
        >
          <div className="nnn-part-icon" style={{ background: 'rgba(16, 185, 129, 0.15)', color: '#059669' }}>🎯</div>
          <div>
            <div className="nnn-part-title-vn">Phần 3: Bài học theo chủ đề</div>
            <div className="nnn-part-title-en">Thematic Lessons (4 Chủ đề)</div>
          </div>
        </div>
      </div>

      {/* ── TOPBAR TIÊU ĐỀ & HÀNH ĐỘNG ── */}
      <div className="nnn-admin-topbar">
        <div className="nnn-topbar-left">
          <h2 className="nnn-admin-main-title">
            <span>{partInfo.icon}</span>
            <span>{partInfo.title}</span>
            <span className="nnn-level-badge">A1 - A2</span>
          </h2>
          <p className="nnn-admin-subtitle">{partInfo.desc}</p>
        </div>

        <div className="nnn-topbar-actions">
          <button className="nnn-btn nnn-btn-primary" onClick={handleOpenCreate}>
            ＋ {currentPart === 'chu_de' ? 'Thêm chủ đề mới' : 'Thêm bài học mới'}
          </button>
        </div>
      </div>

      {/* ── THANH CHUYỂN ĐỔI CHẾ ĐỘ XEM: LỘ TRÌNH DUOLINGO VS BẢNG QUẢN TRỊ ── */}
      <div className="nnn-view-switch-bar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-secondary)' }}>
            Chế độ hiển thị:
          </span>
          <div className="nnn-view-switch-buttons">
            <button
              className={`nnn-switch-btn ${viewMode === 'roadmap' ? 'is-active' : ''}`}
              onClick={() => setViewMode('roadmap')}
            >
              🧗 Lộ trình Leo núi (Dây Ziczac Trái - Phải)
            </button>
            <button
              className={`nnn-switch-btn ${viewMode === 'table' ? 'is-active' : ''}`}
              onClick={() => setViewMode('table')}
            >
              📋 Bảng quản trị dữ liệu (Table)
            </button>
          </div>
        </div>

        <div>
          <span className="nnn-count-badge">
            {lessons.length} {currentPart === 'chu_de' ? 'chủ đề' : 'bài học'}
          </span>
        </div>
      </div>

      {/* ── HIỂN THỊ CHÍNH THEO CHẾ ĐỘ ── */}
      {viewMode === 'roadmap' ? (
        /* CHẾ ĐỘ 1: LỘ TRÌNH DUOLINGO GAME */
        <DuolingoRoadmap
          partTitle={partInfo.title}
          partSubTitle={partInfo.sub}
          lessons={roadmapLessons}
          onOpenSkills={(l) => setSelectedLessonForSkills(l)}
          onOpenComprehensiveQuiz={() => {
            if (onNavigateQuiz) onNavigateQuiz(partInfo.quizRoute)
          }}
          onEditLesson={(l) => handleOpenEdit(l)}
        />
      ) : (
        /* CHẾ ĐỘ 2: BẢNG DỮ LIỆU QUẢN TRỊ (TABLE VIEW) */
        <div className="nnn-q-table-card">
          <div className="nnn-table-wrap">
            <table className="nnn-q-table">
              <thead>
                <tr>
                  <th style={{ width: '70px' }}>Mã bài</th>
                  <th style={{ minWidth: '260px' }}>Tên bài học</th>
                  <th style={{ minWidth: '220px' }}>Trọng tâm / Tình huống</th>
                  <th style={{ width: '80px', textAlign: 'center' }}>Cấp độ</th>
                  <th style={{ width: '100px', textAlign: 'center' }}>6 Kỹ năng</th>
                  <th style={{ width: '130px', textAlign: 'center' }}>Trạng thái</th>
                  <th style={{ width: '160px', textAlign: 'center' }}>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {pagedTableLessons.map((item) => (
                  <tr key={item.id} style={{ opacity: item.trang_thai === 0 ? 0.6 : 1 }}>
                    {/* Mã bài */}
                    <td>
                      <code style={{ fontWeight: 800, color: 'var(--accent)', fontSize: '12px' }}>
                        {item.ma_bai}
                      </code>
                    </td>

                    {/* Tên bài: Tiếng Việt in hoa (font 20px), Tiếng Anh (font 13px) */}
                    <td>
                      <div className="duo-title-vn" style={{ fontSize: '18px', marginBottom: 2 }}>
                        {item.ten_bai_vn}
                      </div>
                      {item.ten_bai_en && (
                        <div className="duo-title-en" style={{ fontSize: '13px' }}>
                          {item.ten_bai_en}
                        </div>
                      )}
                    </td>

                    {/* Trọng tâm / Tình huống */}
                    <td>
                      <div style={{ fontSize: '12.5px', color: 'var(--text-secondary)' }}>
                        {item.mo_ta_vn || 'Chưa cập nhật mô tả'}
                      </div>
                    </td>

                    {/* Cấp độ */}
                    <td style={{ textAlign: 'center' }}>
                      <span className={`nnn-level-badge ${item.cap_do === 'A2' ? 'nnn-level-a2' : ''}`}>
                        {item.cap_do}
                      </span>
                    </td>

                    {/* 6 Kỹ năng con */}
                    <td style={{ textAlign: 'center' }}>
                      <button
                        className="nnn-btn nnn-btn-sm nnn-btn-primary"
                        style={{ padding: '4px 10px', fontSize: 12 }}
                        onClick={() => setSelectedLessonForSkills(item)}
                      >
                        🎯 6 Kỹ năng
                      </button>
                    </td>

                    {/* Toggle trạng thái */}
                    <td style={{ textAlign: 'center' }}>
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                        <label className="nnn-toggle-switch" title={Number(item.trang_thai) === 1 ? 'Mở' : 'Đóng'}>
                          <input
                            type="checkbox"
                            checked={Number(item.trang_thai) === 1}
                            onChange={() => toggleStatus(item)}
                          />
                          <span className="nnn-slider"></span>
                        </label>
                        <span className={`status-badge ${Number(item.trang_thai) === 1 ? 'status-active' : 'status-inactive'}`}>
                          {Number(item.trang_thai) === 1 ? 'Mở' : 'Đóng'}
                        </span>
                      </div>
                    </td>

                    {/* Nút Sửa / Xóa */}
                    <td>
                      <div className="nnn-action-btn-group" style={{ justifyContent: 'center' }}>
                        <button
                          className="nnn-btn-icon"
                          title="Chỉnh sửa bài học"
                          onClick={() => handleOpenEdit(item)}
                        >
                          ✏️
                        </button>
                        <button
                          className="nnn-btn-icon delete"
                          title="Xóa bài học"
                          onClick={() => {
                            setActiveItem(item)
                            setDeleteModalOpen(true)
                          }}
                        >
                          🗑️
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <PaginationBar
            page={safePage}
            totalItems={tableLessons.length}
            pageSize={pageSize}
            unitLabel={currentPart === 'chu_de' ? 'chủ đề' : 'bài học'}
            onPageChange={setPage}
          />
        </div>
      )}

      {/* ── MODAL QUẢN LÝ 6 KỸ NĂNG ── */}
      {selectedLessonForSkills && (
        <SixSkillsManagerModal
          lesson={{
            id: selectedLessonForSkills.id,
            ma_bai: selectedLessonForSkills.ma_bai,
            ten_bai_vn: selectedLessonForSkills.ten_bai_vn,
            ten_bai_en: selectedLessonForSkills.ten_bai_en,
            loai_phan: currentPart,
            cap_do: selectedLessonForSkills.cap_do,
          }}
          onClose={() => setSelectedLessonForSkills(null)}
        />
      )}

      {/* ── MODAL: THÊM / SỬA BÀI HỌC / CHỦ ĐỀ (ADMIN) ── */}
      {(createModalOpen || editModalOpen) && (
        <div
          className="nnn-modal-overlay"
          onClick={() => {
            setCreateModalOpen(false)
            setEditModalOpen(false)
          }}
        >
          <div className="nnn-modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 620 }}>
            <div className="nnn-modal-header">
              <h3>
                {createModalOpen
                  ? `＋ Thêm ${currentPart === 'chu_de' ? 'chủ đề mới' : 'bài học mới'}`
                  : `✏️ Chỉnh sửa ${activeItem?.ma_bai}`}
              </h3>
              <button
                className="nnn-modal-close"
                onClick={() => {
                  setCreateModalOpen(false)
                  setEditModalOpen(false)
                }}
              >
                ✕
              </button>
            </div>

            <div className="nnn-modal-body">
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div className="nnn-form-row">
                  <label>Mã bài (ma_bai) *</label>
                  <input
                    className="nnn-input nnn-input-wide"
                    value={form.ma_bai}
                    onChange={e => setForm(p => ({ ...p, ma_bai: e.target.value }))}
                  />
                </div>
                <div className="nnn-form-row">
                  <label>Cấp độ chuẩn CEFR *</label>
                  <select
                    className="nnn-input nnn-input-wide"
                    value={form.cap_do}
                    onChange={e => setForm(p => ({ ...p, cap_do: e.target.value }))}
                  >
                    <option value="A1">A1 (Căn bản)</option>
                    <option value="A2">A2 (Sơ trung cấp)</option>
                    <option value="B1">B1 (Trung cấp)</option>
                  </select>
                </div>
              </div>

              <div className="nnn-form-row">
                <label>Tên tiếng Việt (ten_bai_vn - Font 20px in hoa) *</label>
                <input
                  className="nnn-input nnn-input-wide"
                  placeholder="vd: BÀI 1: XIN LỖI, ANH TÊN GÌ?"
                  value={form.ten_bai_vn}
                  onChange={e => setForm(p => ({ ...p, ten_bai_vn: e.target.value }))}
                />
              </div>

              <div className="nnn-form-row">
                <label>Tên tiếng Anh (ten_bai_en - Font 13px in nghiêng)</label>
                <input
                  className="nnn-input nnn-input-wide"
                  placeholder="vd: Excuse me, what is your name?"
                  value={form.ten_bai_en}
                  onChange={e => setForm(p => ({ ...p, ten_bai_en: e.target.value }))}
                />
              </div>

              <div className="nnn-form-row">
                <label>Trọng tâm phát âm (Phần 2) / Tình huống thực tế (Phần 3)</label>
                <textarea
                  className="nnn-input nnn-input-wide"
                  rows={2}
                  placeholder="Mô tả trọng tâm kiến thức..."
                  value={form.mo_ta_vn}
                  onChange={e => setForm(p => ({ ...p, mo_ta_vn: e.target.value }))}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div className="nnn-form-row">
                  <label>Số thứ tự bài</label>
                  <input
                    type="number"
                    className="nnn-input nnn-input-wide"
                    value={form.so_bai}
                    onChange={e => setForm(p => ({ ...p, so_bai: Number(e.target.value) || 1 }))}
                  />
                </div>
                <div className="nnn-form-row">
                  <label>Trạng thái hiển thị</label>
                  <select
                    className="nnn-input nnn-input-wide"
                    value={form.trang_thai}
                    onChange={e => setForm(p => ({ ...p, trang_thai: Number(e.target.value) }))}
                  >
                    <option value={1}>Mở</option>
                    <option value={0}>Đóng</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="nnn-modal-footer">
              <button
                className="nnn-btn"
                onClick={() => {
                  setCreateModalOpen(false)
                  setEditModalOpen(false)
                }}
              >
                Hủy
              </button>
              <button
                className="nnn-btn nnn-btn-primary"
                onClick={createModalOpen ? handleSaveCreate : handleSaveEdit}
              >
                {createModalOpen ? 'Thêm vào hệ thống' : 'Lưu cập nhật'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── MODAL: XÁC NHẬN XÓA BÀI HỌC / CHỦ ĐỀ ── */}
      {deleteModalOpen && activeItem && (
        <div className="nnn-modal-overlay" onClick={() => setDeleteModalOpen(false)}>
          <div className="nnn-modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 420 }}>
            <div className="nnn-modal-header">
              <h3 style={{ color: '#ef4444' }}>⚠️ Xác nhận xóa</h3>
              <button className="nnn-modal-close" onClick={() => setDeleteModalOpen(false)}>✕</button>
            </div>
            <div className="nnn-modal-body">
              <p>Bạn có chắc chắn muốn xóa bài học/chủ đề <strong>{activeItem.ten_bai_vn}</strong> không? Các bài tập kỹ năng liên quan sẽ bị xóa.</p>
            </div>
            <div className="nnn-modal-footer">
              <button className="nnn-btn" onClick={() => setDeleteModalOpen(false)}>Hủy</button>
              <button
                className="nnn-btn"
                style={{ background: '#ef4444', color: 'white', borderColor: 'transparent' }}
                onClick={handleConfirmDelete}
              >
                Xóa ngay
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

