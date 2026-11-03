// ============================================================================
// SixSkillsManagerModal.tsx – Quản lý 6 Kỹ Năng của từng Bài học
// 1. Phát âm (1.1 Tập phát âm, 1.2 Tập ghép & đọc tổ hợp âm, 1.3 Thanh điệu)
// 2. Nghe và lặp lại
// 3. Tập đọc (3.1 Đọc các chữ, 3.2 Tập đối thoại)
// 4. Ngữ pháp
// 5. Nhận diện và thay thế
// 6. Viết chính tả
// ============================================================================
import React, { useState, useEffect } from 'react'
import { API_ENDPOINTS } from '../../config/apiConfig'
import './nguoi_nuoc_ngoai_admin.css'

export type SkillIndex = 1 | 2 | 3 | 4 | 5 | 6

export interface SkillItemData {
  id: number
  bai_hoc_id: number
  ky_nang_id: number
  tu_tv: string
  goi_y?: string
  am_thanh?: string
  hinh_anh?: string
  sub_kind?: string
  thu_tu: number
}

interface SixSkillsManagerModalProps {
  lesson: {
    id: number
    ma_bai: string
    ten_bai_vn: string
    ten_bai_en: string
    loai_phan: string
    cap_do: string
  }
  onClose: () => void
}

const SKILL_DEFINITIONS = [
  {
    key: 1,
    title: '1. Phát âm',
    icon: '🗣️',
    desc: '1.1. Tập phát âm · 1.2. Tập ghép & đọc tổ hợp âm · 1.3. Thanh điệu',
    subSkills: ['1.1. Tập phát âm', '1.2. Ghép & đọc tổ hợp âm', '1.3. Thanh điệu'],
  },
  {
    key: 2,
    title: '2. Nghe và lặp lại',
    icon: '🎧',
    desc: 'Luyện nghe câu mẫu chuẩn bản xứ và lặp lại ngữ điệu',
    subSkills: ['Nghe âm mẫu', 'Lặp lại theo nhịp', 'Kiểm tra phát âm'],
  },
  {
    key: 3,
    title: '3. Tập đọc',
    icon: '📖',
    desc: '3.1. Đọc các chữ & từ vựng · 3.2. Tập đối thoại giao tiếp',
    subSkills: ['3.1. Đọc các chữ & từ', '3.2. Tập đối thoại thực tế'],
  },
  {
    key: 4,
    title: '4. Ngữ pháp',
    icon: '📋',
    desc: 'Quy tắc ngữ pháp, cấu trúc mẫu câu và ví dụ minh họa',
    subSkills: ['Cấu trúc câu', 'Quy tắc ngữ pháp', 'Ví dụ câu mẫu'],
  },
  {
    key: 5,
    title: '5. Nhận diện & thay thế',
    icon: '🔄',
    desc: 'Bài tập nhận diện thành phần câu và thay thế từ vựng tương đương',
    subSkills: ['Nhận diện từ loại', 'Thay thế từ vào câu', 'Biến đổi ngữ cảnh'],
  },
  {
    key: 6,
    title: '6. Viết chính tả',
    icon: '✍️',
    desc: 'Nghe - viết từ ngữ, luyện gõ chính tả tiếng Việt có dấu chuẩn xác',
    subSkills: ['Điền chữ cái/dấu', 'Nghe - viết chính tả', 'Sửa lỗi chính tả'],
  },
]

export default function SixSkillsManagerModal({ lesson, onClose }: SixSkillsManagerModalProps) {
  const [activeSkill, setActiveSkill] = useState<SkillIndex>(1)
  const [activeSubTab, setActiveSubTab] = useState<string>('')
  const [items, setItems] = useState<SkillItemData[]>([])
  const [loading, setLoading] = useState(false)

  // Modal Add / Edit
  const [formOpen, setFormOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<SkillItemData | null>(null)
  const [formData, setFormData] = useState({
    tu_tv: '',
    goi_y: '',
    am_thanh: '',
    hinh_anh: '',
    sub_kind: '',
    thu_tu: 1,
  })

  // Mock fallback theo bài học để luôn có nội dung đẹp mắt
  const getMockForSkill = (skillKey: SkillIndex): SkillItemData[] => {
    if (skillKey === 1) {
      return [
        { id: 101, bai_hoc_id: lesson.id, ky_nang_id: 1, tu_tv: 'Xin chào', goi_y: '/sin tʃaːw˨˩/ (Hello)', sub_kind: '1.1. Tập phát âm', thu_tu: 1 },
        { id: 102, bai_hoc_id: lesson.id, ky_nang_id: 1, tu_tv: 'Anh / Em', goi_y: '/aɲ/ - /ɛm/ (Pronouns)', sub_kind: '1.2. Ghép & đọc tổ hợp âm', thu_tu: 2 },
        { id: 103, bai_hoc_id: lesson.id, ky_nang_id: 1, tu_tv: 'Má, Mà, Mả, Mã, Mạ', goi_y: '6 thanh điệu: Ngang - Huyền - Sắc - Hỏi - Ngã - Nặng', sub_kind: '1.3. Thanh điệu', thu_tu: 3 },
      ]
    }
    if (skillKey === 2) {
      return [
        { id: 201, bai_hoc_id: lesson.id, ky_nang_id: 2, tu_tv: 'Xin lỗi, anh tên gì?', goi_y: 'Excuse me, what is your name?', sub_kind: 'Nghe âm mẫu', thu_tu: 1 },
        { id: 202, bai_hoc_id: lesson.id, ky_nang_id: 2, tu_tv: 'Tôi tên là John.', goi_y: 'My name is John.', sub_kind: 'Lặp lại theo nhịp', thu_tu: 2 },
        { id: 203, bai_hoc_id: lesson.id, ky_nang_id: 2, tu_tv: 'Rất vui được gặp anh!', goi_y: 'Nice to meet you!', sub_kind: 'Kiểm tra phát âm', thu_tu: 3 },
      ]
    }
    if (skillKey === 3) {
      return [
        { id: 301, bai_hoc_id: lesson.id, ky_nang_id: 3, tu_tv: 'Tên, Bạn, Tôi, Cô, Chú, Bác', goi_y: 'Các danh từ chỉ người và đại từ xưng hô', sub_kind: '3.1. Đọc các chữ & từ', thu_tu: 1 },
        { id: 302, bai_hoc_id: lesson.id, ky_nang_id: 3, tu_tv: 'Nam: Xin chào cô! / Lan: Chào em, em tên là gì?', goi_y: 'Hội thoại chào hỏi xã giao tại trường học', sub_kind: '3.2. Tập đối thoại thực tế', thu_tu: 2 },
      ]
    }
    if (skillKey === 4) {
      return [
        { id: 401, bai_hoc_id: lesson.id, ky_nang_id: 4, tu_tv: 'Chủ ngữ + là + Tên / Danh từ', goi_y: 'Ví dụ: Tôi là David. / Cô ấy là giáo viên.', sub_kind: 'Cấu trúc câu', thu_tu: 1 },
        { id: 402, bai_hoc_id: lesson.id, ky_nang_id: 4, tu_tv: 'Câu hỏi nghi vấn với "gì": ... + tên là gì?', goi_y: 'Ví dụ: Bạn tên là gì? / Cái này là cái gì?', sub_kind: 'Quy tắc ngữ pháp', thu_tu: 2 },
      ]
    }
    if (skillKey === 5) {
      return [
        { id: 501, bai_hoc_id: lesson.id, ky_nang_id: 5, tu_tv: 'Tôi tên là [Lan] ➜ Tôi tên là [Mary] / [David]', goi_y: 'Thay thế tên riêng vào cấu trúc giới thiệu bản thân', sub_kind: 'Thay thế từ vào câu', thu_tu: 1 },
        { id: 502, bai_hoc_id: lesson.id, ky_nang_id: 5, tu_tv: '[Anh] tên gì? ➜ [Chị] tên gì? / [Bạn] tên gì?', goi_y: 'Thay thế đại từ xưng hô phù hợp với đối tượng giao tiếp', sub_kind: 'Biến đổi ngữ cảnh', thu_tu: 2 },
      ]
    }
    return [
      { id: 601, bai_hoc_id: lesson.id, ky_nang_id: 6, tu_tv: 'x_n ch_o (điền i, à)', goi_y: 'Đáp án: xin chào (Hello)', sub_kind: 'Điền chữ cái/dấu', thu_tu: 1 },
      { id: 602, bai_hoc_id: lesson.id, ky_nang_id: 6, tu_tv: 'Nghe và viết lại: "Tôi là người Mỹ"', goi_y: 'I am American', sub_kind: 'Nghe - viết chính tả', thu_tu: 2 },
    ]
  }

  // Fetch từ API với fallback
  useEffect(() => {
    setLoading(true)
    fetch(`${API_ENDPOINTS.BAI_TAP_KY_NANG}?bai_hoc_id=${lesson.id}&ky_nang_id=${activeSkill}`)
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data) && data.length > 0) {
          setItems(data)
        } else {
          setItems(getMockForSkill(activeSkill))
        }
      })
      .catch(() => {
        setItems(getMockForSkill(activeSkill))
      })
      .finally(() => setLoading(false))

    const currentDef = SKILL_DEFINITIONS.find(s => s.key === activeSkill)
    if (currentDef && currentDef.subSkills.length > 0) {
      setActiveSubTab(currentDef.subSkills[0])
    }
  }, [lesson.id, activeSkill])

  // Phát âm TTS tiếng Việt
  const speakText = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel()
      const utterance = new SpeechSynthesisUtterance(text)
      utterance.lang = 'vi-VN'
      utterance.rate = 0.85
      window.speechSynthesis.speak(utterance)
    } else {
      alert(`Đang phát âm: ${text}`)
    }
  }

  // Thêm mới
  const handleOpenAdd = () => {
    setEditingItem(null)
    setFormData({
      tu_tv: '',
      goi_y: '',
      am_thanh: '',
      hinh_anh: '',
      sub_kind: activeSubTab,
      thu_tu: items.length + 1,
    })
    setFormOpen(true)
  }

  // Chỉnh sửa
  const handleOpenEdit = (item: SkillItemData) => {
    setEditingItem(item)
    setFormData({
      tu_tv: item.tu_tv,
      goi_y: item.goi_y || '',
      am_thanh: item.am_thanh || '',
      hinh_anh: item.hinh_anh || '',
      sub_kind: item.sub_kind || activeSubTab,
      thu_tu: item.thu_tu,
    })
    setFormOpen(true)
  }

  // Lưu form
  const handleSaveForm = async () => {
    if (!formData.tu_tv.trim()) {
      alert('Vui lòng nhập nội dung tiếng Việt!')
      return
    }

    if (editingItem) {
      // Cập nhật
      try {
        await fetch(`${API_ENDPOINTS.BAI_TAP_KY_NANG}/${editingItem.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            bai_hoc_id: lesson.id,
            ky_nang_id: activeSkill,
            ...formData,
          }),
        })
      } catch {}

      setItems(prev =>
        prev.map(i => (i.id === editingItem.id ? { ...i, ...formData } : i))
      )
    } else {
      // Thêm mới
      const newId = Date.now()
      try {
        await fetch(API_ENDPOINTS.BAI_TAP_KY_NANG, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            bai_hoc_id: lesson.id,
            ky_nang_id: activeSkill,
            ...formData,
          }),
        })
      } catch {}

      const newItem: SkillItemData = {
        id: newId,
        bai_hoc_id: lesson.id,
        ky_nang_id: activeSkill,
        ...formData,
      }
      setItems(prev => [...prev, newItem])
    }

    setFormOpen(false)
  }

  // Xóa
  const handleDeleteItem = async (id: number) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa mục luyện tập này?')) return
    try {
      await fetch(`${API_ENDPOINTS.BAI_TAP_KY_NANG}/${id}`, { method: 'DELETE' })
    } catch {}
    setItems(prev => prev.filter(i => i.id !== id))
  }

  const currentDef = SKILL_DEFINITIONS.find(s => s.key === activeSkill)!

  return (
    <div className="nnn-modal-overlay" onClick={onClose}>
      <div className="nnn-modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 880, width: '92%' }}>
        {/* Header Modal */}
        <div className="nnn-modal-header" style={{ padding: '16px 24px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span className="nnn-kind-badge nnn-kind-mcq">{lesson.ma_bai}</span>
              <h3 style={{ margin: 0, fontSize: 18, color: 'var(--text-primary)' }}>
                {lesson.ten_bai_vn}
              </h3>
            </div>
            {lesson.ten_bai_en && (
              <div style={{ fontSize: 13, color: 'var(--text-muted)', fontStyle: 'italic', marginTop: 3 }}>
                {lesson.ten_bai_en}
              </div>
            )}
          </div>
          <button className="nnn-modal-close" onClick={onClose}>✕</button>
        </div>

        {/* Body Modal */}
        <div className="nnn-modal-body" style={{ padding: '20px 24px', gap: 18 }}>
          {/* Navigation 6 kỹ năng */}
          <div className="nnn-skill-tabs-nav">
            {SKILL_DEFINITIONS.map(def => (
              <button
                key={def.key}
                className={`nnn-skill-tab-item ${activeSkill === def.key ? 'is-selected' : ''}`}
                onClick={() => setActiveSkill(def.key as SkillIndex)}
              >
                <span>{def.icon}</span>
                <span>{def.title}</span>
              </button>
            ))}
          </div>

          {/* Sub-tabs / Phân mục con nếu có */}
          {currentDef.subSkills.length > 1 && (
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)' }}>Phần nhỏ:</span>
              {currentDef.subSkills.map(sub => (
                <button
                  key={sub}
                  className="nnn-filter-btn"
                  style={{
                    padding: '4px 12px',
                    fontSize: 12,
                    background: activeSubTab === sub ? 'var(--primary-pale)' : 'white',
                    borderColor: activeSubTab === sub ? 'var(--primary)' : 'var(--border)',
                    color: activeSubTab === sub ? 'var(--primary-dark)' : 'var(--text-secondary)',
                    fontWeight: activeSubTab === sub ? 700 : 500,
                  }}
                  onClick={() => setActiveSubTab(sub)}
                >
                  {sub}
                </button>
              ))}
            </div>
          )}

          {/* Skill Content Card */}
          <div className="nnn-skill-body-card">
            <div className="nnn-skill-header-row">
              <div>
                <div className="nnn-skill-title">
                  <span>{currentDef.icon}</span>
                  <span>{currentDef.title}</span>
                  <span className="nnn-subskill-badge">{items.length} mục dữ liệu</span>
                </div>
                <div style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 4 }}>
                  {currentDef.desc}
                </div>
              </div>
              <button className="nnn-btn nnn-btn-primary nnn-btn-sm" onClick={handleOpenAdd}>
                ＋ Thêm nội dung kỹ năng
              </button>
            </div>

            {/* List items */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxHeight: 360, overflowY: 'auto' }}>
              {loading ? (
                <div style={{ textAlign: 'center', padding: 30, color: 'var(--text-muted)' }}>
                  ⏳ Đang tải dữ liệu kỹ năng...
                </div>
              ) : items.length === 0 ? (
                <div style={{ textAlign: 'center', padding: 30, color: 'var(--text-muted)' }}>
                  Chưa có dữ liệu bài tập cho kỹ năng này. Bấm "Thêm nội dung" để bổ sung.
                </div>
              ) : (
                items.map((item, idx) => (
                  <div key={item.id || idx} className="nnn-skill-item-row">
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                        <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--accent)' }}>#{idx + 1}</span>
                        {item.sub_kind && (
                          <span style={{ fontSize: 11, background: 'rgba(0,0,0,0.06)', padding: '1px 6px', borderRadius: 4 }}>
                            {item.sub_kind}
                          </span>
                        )}
                        <strong style={{ fontSize: 14, color: 'var(--text-primary)' }}>{item.tu_tv}</strong>
                      </div>
                      {item.goi_y && (
                        <div style={{ fontSize: 12, color: 'var(--text-muted)', fontStyle: 'italic' }}>
                          💡 {item.goi_y}
                        </div>
                      )}
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <button
                        className="nnn-audio-btn-sm"
                        title="Phát âm tiếng Việt giọng chuẩn"
                        onClick={() => speakText(item.tu_tv)}
                      >
                        🔊 Nghe thử
                      </button>
                      <button
                        className="nnn-btn-icon"
                        title="Chỉnh sửa mục này"
                        onClick={() => handleOpenEdit(item)}
                      >
                        ✏️
                      </button>
                      <button
                        className="nnn-btn-icon delete"
                        title="Xóa mục này"
                        onClick={() => handleDeleteItem(item.id)}
                      >
                        🗑️
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="nnn-modal-footer">
          <button className="nnn-btn nnn-btn-primary" onClick={onClose}>
            Hoàn tất xem kỹ năng
          </button>
        </div>
      </div>

      {/* Mini Modal Thêm/Sửa Item Kỹ năng */}
      {formOpen && (
        <div className="nnn-modal-overlay" onClick={() => setFormOpen(false)} style={{ zIndex: 2100 }}>
          <div className="nnn-modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 520 }}>
            <div className="nnn-modal-header">
              <h3>{editingItem ? '✏️ Sửa mục kỹ năng' : `＋ Thêm mục vào ${currentDef.title}`}</h3>
              <button className="nnn-modal-close" onClick={() => setFormOpen(false)}>✕</button>
            </div>
            <div className="nnn-modal-body">
              <div className="nnn-form-row">
                <label>Phân mục con (Nhãn kỹ năng)</label>
                <select
                  className="nnn-input nnn-input-wide"
                  value={formData.sub_kind}
                  onChange={e => setFormData(p => ({ ...p, sub_kind: e.target.value }))}
                >
                  {currentDef.subSkills.map(s => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              <div className="nnn-form-row">
                <label>Từ vựng / Câu tiếng Việt cần luyện tập *</label>
                <textarea
                  className="nnn-input nnn-input-wide"
                  rows={2}
                  placeholder="vd: Xin lỗi, anh tên là gì?"
                  value={formData.tu_tv}
                  onChange={e => setFormData(p => ({ ...p, tu_tv: e.target.value }))}
                />
              </div>

              <div className="nnn-form-row">
                <label>Gợi ý nghĩa tiếng Anh / Phiên âm IPA / Giải thích</label>
                <input
                  className="nnn-input nnn-input-wide"
                  placeholder="vd: Excuse me, what is your name?"
                  value={formData.goi_y}
                  onChange={e => setFormData(p => ({ ...p, goi_y: e.target.value }))}
                />
              </div>

              <div className="nnn-form-row">
                <label>Số thứ tự hiển thị</label>
                <input
                  type="number"
                  className="nnn-input nnn-input-wide"
                  value={formData.thu_tu}
                  onChange={e => setFormData(p => ({ ...p, thu_tu: Number(e.target.value) || 1 }))}
                />
              </div>
            </div>
            <div className="nnn-modal-footer">
              <button className="nnn-btn" onClick={() => setFormOpen(false)}>Hủy</button>
              <button className="nnn-btn nnn-btn-primary" onClick={handleSaveForm}>
                Lưu dữ liệu
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

