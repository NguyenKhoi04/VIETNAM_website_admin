// ============================================================================
// danh-sach-bai-hoc-p2.tsx – Quản lý danh sách bài học Phần 2 (Luyện phát âm)
// Dành cho: Phân vùng Người nước ngoài
// ============================================================================
import React, { useState } from 'react'
import './nguoi_nuoc_ngoai_admin.css'

export interface BaiHocPhatAm {
  id: number
  ma_bai: string
  ten_bai: string
  trong_tam: string
  cap_do: 'A1' | 'A2'
  so_am_mau: number
  so_bai_tap: number
  mo_ta: string
  trang_thai: 'active' | 'inactive'
  bai_tap_route?: string
}

const INITIAL_BAI_HOC_P2: BaiHocPhatAm[] = [
  {
    id: 1,
    ma_bai: 'P2B1',
    ten_bai: 'Bài 1: Nguyên âm đơn và nguyên âm đôi',
    trong_tam: 'Nguyên âm: a, ă, â, e, ê, i/y, o, ô, ơ, u, ư & ia, ưa, ua',
    cap_do: 'A1',
    so_am_mau: 15,
    so_bai_tap: 12,
    mo_ta: 'Nhận biết mặt chữ, khẩu hình miệng và cách phát âm chuẩn xác các nguyên âm tiếng Việt.',
    trang_thai: 'active',
  },
  {
    id: 2,
    ma_bai: 'P2B2',
    ten_bai: 'Bài 2: Phụ âm đơn và phụ âm kép',
    trong_tam: 'Phụ âm đơn (b, c, d, đ, m, n...) & Phụ âm kép (ch, gh, kh, nh, ng, ph, th, tr)',
    cap_do: 'A1',
    so_am_mau: 27,
    so_bai_tap: 15,
    mo_ta: 'Luyện vị trí đặt lưỡi và bật hơi chuẩn xác cho các âm dễ nhầm lẫn như d/đ, tr/ch, ng/nh.',
    trang_thai: 'active',
  },
  {
    id: 3,
    ma_bai: 'P2B3',
    ten_bai: 'Bài 3: Hệ thống 6 thanh điệu tiếng Việt',
    trong_tam: 'Thanh Ngang, Huyền, Sắc, Hỏi, Ngã, Nặng',
    cap_do: 'A1',
    so_am_mau: 18,
    so_bai_tap: 20,
    mo_ta: 'Quy tắc cao độ, độ dài và cách đánh dấu thanh điệu (đặc biệt phân biệt dấu Hỏi và Ngã).',
    trang_thai: 'active',
  },
  {
    id: 4,
    ma_bai: 'P2B4',
    ten_bai: 'Bài 4: Bài tập tổng hợp phát âm (A1)',
    trong_tam: 'Tổng hợp trắc nghiệm, điền từ, sắp xếp câu, hội thoại và nghe phát âm',
    cap_do: 'A1',
    so_am_mau: 50,
    so_bai_tap: 50,
    mo_ta: 'Ngân hàng bài tập 50 câu đánh giá toàn diện kỹ năng nghe hiểu và phát âm cấp độ A1.',
    trang_thai: 'active',
    bai_tap_route: 'nnn-p2b4-full',
  },
]

interface DanhSachBaiHocP2Props {
  onSelectLesson?: (routeId: string) => void
}

export default function DanhSachBaiHocP2({ onSelectLesson }: DanhSachBaiHocP2Props) {
  const [lessons, setLessons] = useState<BaiHocPhatAm[]>(INITIAL_BAI_HOC_P2)
  const [search, setSearch] = useState('')
  const [levelFilter, setLevelFilter] = useState<'all' | 'A1' | 'A2'>('all')

  // Modals
  const [createModalOpen, setCreateModalOpen] = useState(false)
  const [editModalOpen, setEditModalOpen] = useState(false)
  const [detailModalOpen, setDetailModalOpen] = useState(false)
  const [deleteModalOpen, setDeleteModalOpen] = useState(false)
  const [selectedLesson, setSelectedLesson] = useState<BaiHocPhatAm | null>(null)

  // Form State
  const [form, setForm] = useState<Omit<BaiHocPhatAm, 'id'>>({
    ma_bai: '',
    ten_bai: '',
    trong_tam: '',
    cap_do: 'A1',
    so_am_mau: 10,
    so_bai_tap: 10,
    mo_ta: '',
    trang_thai: 'active',
  })

  const filtered = lessons.filter(l => {
    const matchSearch =
      l.ten_bai.toLowerCase().includes(search.toLowerCase()) ||
      l.trong_tam.toLowerCase().includes(search.toLowerCase()) ||
      l.ma_bai.toLowerCase().includes(search.toLowerCase())
    const matchLevel = levelFilter === 'all' || l.cap_do === levelFilter
    return matchSearch && matchLevel
  })

  // Thống kê
  const totalCount = lessons.length
  const activeCount = lessons.filter(l => l.trang_thai === 'active').length
  const a1Count = lessons.filter(l => l.cap_do === 'A1').length
  const a2Count = lessons.filter(l => l.cap_do === 'A2').length

  // Toggle trạng thái
  const toggleStatus = (id: number) => {
    setLessons(prev =>
      prev.map(l => (l.id === id ? { ...l, trang_thai: l.trang_thai === 'active' ? 'inactive' : 'active' } : l))
    )
  }

  // Thêm mới
  const handleOpenCreate = () => {
    setForm({
      ma_bai: `P2B${lessons.length + 1}`,
      ten_bai: `Bài ${lessons.length + 1}: `,
      trong_tam: '',
      cap_do: 'A1',
      so_am_mau: 10,
      so_bai_tap: 10,
      mo_ta: '',
      trang_thai: 'active',
    })
    setCreateModalOpen(true)
  }

  const handleSaveCreate = () => {
    if (!form.ten_bai.trim()) {
      alert('Vui lòng nhập tên bài học!')
      return
    }
    const newLesson: BaiHocPhatAm = {
      ...form,
      id: Date.now(),
    }
    setLessons(prev => [...prev, newLesson])
    setCreateModalOpen(false)
  }

  // Chỉnh sửa
  const handleOpenEdit = (lesson: BaiHocPhatAm) => {
    setSelectedLesson(lesson)
    setForm({
      ma_bai: lesson.ma_bai,
      ten_bai: lesson.ten_bai,
      trong_tam: lesson.trong_tam,
      cap_do: lesson.cap_do,
      so_am_mau: lesson.so_am_mau,
      so_bai_tap: lesson.so_bai_tap,
      mo_ta: lesson.mo_ta,
      trang_thai: lesson.trang_thai,
    })
    setEditModalOpen(true)
  }

  const handleSaveEdit = () => {
    if (!selectedLesson) return
    setLessons(prev =>
      prev.map(l => (l.id === selectedLesson.id ? { ...l, ...form } : l))
    )
    setEditModalOpen(false)
  }

  // Xóa
  const handleConfirmDelete = () => {
    if (!selectedLesson) return
    setLessons(prev => prev.filter(l => l.id !== selectedLesson.id))
    setDeleteModalOpen(false)
  }

  return (
    <div className="nnn-admin-container">
      {/* ── Topbar ── */}
      <div className="nnn-admin-topbar">
        <div className="nnn-topbar-left">
          <h2 className="nnn-admin-main-title">
            🗣️ Phần 2: Luyện phát âm – Danh sách bài học
          </h2>
          <p className="nnn-admin-subtitle">
            Quản trị chương trình luyện phát âm tiếng Việt dành cho người nước ngoài (Nguyên âm, Phụ âm, 6 Thanh điệu & Biến điệu)
          </p>
        </div>
        <div className="nnn-topbar-actions">
          <button className="nnn-btn nnn-btn-primary" onClick={handleOpenCreate}>
            ＋ Thêm bài học mới
          </button>
        </div>
      </div>

      {/* ── Thống kê ── */}
      <div className="nnn-admin-stats-bar" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
        <div className="nnn-mini-stat">
          <div className="nnn-mini-stat-icon" style={{ background: 'rgba(59,130,246,0.12)', color: '#2563eb' }}>📚</div>
          <div>
            <div className="nnn-mini-stat-val">{totalCount}</div>
            <div className="nnn-mini-stat-lbl">Tổng bài học</div>
          </div>
        </div>
        <div className="nnn-mini-stat">
          <div className="nnn-mini-stat-icon" style={{ background: 'rgba(16,185,129,0.12)', color: '#059669' }}>✅</div>
          <div>
            <div className="nnn-mini-stat-val">{activeCount}</div>
            <div className="nnn-mini-stat-lbl">Đang kích hoạt</div>
          </div>
        </div>
        <div className="nnn-mini-stat">
          <div className="nnn-mini-stat-icon" style={{ background: 'rgba(139,92,246,0.12)', color: '#7c3aed' }}>🅰️</div>
          <div>
            <div className="nnn-mini-stat-val">{a1Count}</div>
            <div className="nnn-mini-stat-lbl">Cấp độ A1 (Cơ bản)</div>
          </div>
        </div>
        <div className="nnn-mini-stat">
          <div className="nnn-mini-stat-icon" style={{ background: 'rgba(245,158,11,0.12)', color: '#d97706' }}>🅱️</div>
          <div>
            <div className="nnn-mini-stat-val">{a2Count}</div>
            <div className="nnn-mini-stat-lbl">Cấp độ A2 (Nâng cao)</div>
          </div>
        </div>
      </div>

      {/* ── Bộ lọc & Tìm kiếm ── */}
      <div className="nnn-admin-controls">
        <div className="nnn-search-box">
          <span className="nnn-search-icon">🔍</span>
          <input
            type="text"
            placeholder="Tìm theo tên bài học, mã bài, trọng tâm phát âm..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <div className="nnn-control-group">
          <select
            className="nnn-select-filter"
            value={levelFilter}
            onChange={e => setLevelFilter(e.target.value as any)}
          >
            <option value="all">Tất cả cấp độ</option>
            <option value="A1">Cấp độ A1</option>
            <option value="A2">Cấp độ A2</option>
          </select>
          <span className="nnn-count-badge">{filtered.length} bài học</span>
        </div>
      </div>

      {/* ── Bảng danh sách bài học ── */}
      <div className="nnn-q-table-card">
        <div className="nnn-table-wrap">
          <table className="nnn-q-table">
            <thead>
              <tr>
                <th style={{ width: '70px' }}>Mã bài</th>
                <th style={{ minWidth: '220px' }}>Tên bài học</th>
                <th style={{ minWidth: '250px' }}>Trọng tâm phát âm</th>
                <th style={{ width: '90px', textAlign: 'center' }}>Cấp độ</th>
                <th style={{ width: '100px', textAlign: 'center' }}>Số bài tập</th>
                <th style={{ width: '100px', textAlign: 'center' }}>Trạng thái</th>
                <th style={{ width: '180px', textAlign: 'center' }}>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(l => (
                <tr key={l.id} style={{ opacity: l.trang_thai === 'inactive' ? 0.6 : 1 }}>
                  <td>
                    <code style={{ fontWeight: 800, color: 'var(--accent)', fontSize: '12px' }}>
                      {l.ma_bai}
                    </code>
                  </td>
                  <td>
                    <div style={{ fontWeight: 700, color: 'var(--text-primary)', marginBottom: '3px' }}>
                      {l.ten_bai}
                    </div>
                    <div style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>
                      {l.mo_ta}
                    </div>
                  </td>
                  <td>
                    <span style={{ fontSize: '12.5px', color: 'var(--text-secondary)' }}>
                      {l.trong_tam}
                    </span>
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <span className={`nnn-level-badge ${l.cap_do === 'A2' ? 'nnn-level-a2' : ''}`}>
                      {l.cap_do}
                    </span>
                  </td>
                  
                  <td style={{ textAlign: 'center' }}>
                    <span style={{ fontWeight: 700, color: '#059669' }}>
                      {l.so_bai_tap} câu
                    </span>
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <label className="nnn-toggle-switch" title={l.trang_thai === 'active' ? 'Đang kích hoạt' : 'Đang ẩn'}>
                      <input
                        type="checkbox"
                        checked={l.trang_thai === 'active'}
                        onChange={() => toggleStatus(l.id)}
                      />
                      <span className="nnn-slider"></span>
                    </label>
                  </td>
                  <td>
                    <div className="nnn-action-btn-group" style={{ justifyContent: 'center' }}>
                      {l.bai_tap_route && onSelectLesson ? (
                        <button
                          className="nnn-btn nnn-btn-sm nnn-btn-primary"
                          style={{ padding: '3px 8px', fontSize: '11px', whiteSpace: 'nowrap' }}
                          title="Vào quản lý ngân hàng bài tập của bài này"
                          onClick={() => onSelectLesson(l.bai_tap_route!)}
                        >
                          📝 Bài tập (50)
                        </button>
                      ) : null}
                      <button
                        className="nnn-btn-icon"
                        title="Xem chi tiết bài học"
                        onClick={() => {
                          setSelectedLesson(l)
                          setDetailModalOpen(true)
                        }}
                      >
                        👁️
                      </button>
                      <button
                        className="nnn-btn-icon"
                        title="Chỉnh sửa bài học"
                        onClick={() => handleOpenEdit(l)}
                      >
                        ✏️
                      </button>
                      <button
                        className="nnn-btn-icon delete"
                        title="Xóa bài học"
                        onClick={() => {
                          setSelectedLesson(l)
                          setDeleteModalOpen(true)
                        }}
                      >
                        🗑️
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={8} style={{ textAlign: 'center', padding: '36px', color: 'var(--text-muted)' }}>
                    🔍 Không tìm thấy bài học phát âm nào phù hợp.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── MODAL: CHI TIẾT BÀI HỌC ── */}
      {detailModalOpen && selectedLesson && (
        <div className="nnn-modal-overlay" onClick={() => setDetailModalOpen(false)}>
          <div className="nnn-modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 580 }}>
            <div className="nnn-modal-header">
              <h3>🔍 Chi tiết bài học {selectedLesson.ma_bai}</h3>
              <button className="nnn-modal-close" onClick={() => setDetailModalOpen(false)}>✕</button>
            </div>
            <div className="nnn-modal-body">
              <div className="nnn-detail-grid">
                <div className="nnn-detail-lbl">Mã bài học:</div>
                <div className="nnn-detail-val"><code>{selectedLesson.ma_bai}</code></div>

                <div className="nnn-detail-lbl">Tên bài học:</div>
                <div className="nnn-detail-val"><strong>{selectedLesson.ten_bai}</strong></div>

                <div className="nnn-detail-lbl">Cấp độ:</div>
                <div className="nnn-detail-val">
                  <span className={`nnn-level-badge ${selectedLesson.cap_do === 'A2' ? 'nnn-level-a2' : ''}`}>
                    {selectedLesson.cap_do}
                  </span>
                </div>

                <div className="nnn-detail-lbl">Trọng tâm phát âm:</div>
                <div className="nnn-detail-val">{selectedLesson.trong_tam}</div>

                <div className="nnn-detail-lbl">Mô tả bài học:</div>
                <div className="nnn-detail-val">{selectedLesson.mo_ta}</div>

                <div className="nnn-detail-lbl">Thời lượng học:</div>

                <div className="nnn-detail-lbl">Số lượng âm mẫu:</div>
                <div className="nnn-detail-val">{selectedLesson.so_am_mau} âm / từ mẫu có audio</div>

                <div className="nnn-detail-lbl">Số câu bài tập:</div>
                <div className="nnn-detail-val">{selectedLesson.so_bai_tap} câu</div>
              </div>
            </div>
            <div className="nnn-modal-footer">
              <button className="nnn-btn" onClick={() => setDetailModalOpen(false)}>Đóng</button>
              {selectedLesson.bai_tap_route && onSelectLesson && (
                <button
                  className="nnn-btn nnn-btn-primary"
                  onClick={() => {
                    setDetailModalOpen(false)
                    onSelectLesson(selectedLesson.bai_tap_route!)
                  }}
                >
                  📝 Đi đến Quản lý bài tập
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── MODAL: THÊM / SỬA BÀI HỌC ── */}
      {(createModalOpen || editModalOpen) && (
        <div
          className="nnn-modal-overlay"
          onClick={() => {
            setCreateModalOpen(false)
            setEditModalOpen(false)
          }}
        >
          <div className="nnn-modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 600 }}>
            <div className="nnn-modal-header">
              <h3>{createModalOpen ? '＋ Thêm bài học phát âm mới' : `✏️ Chỉnh sửa ${selectedLesson?.ma_bai}`}</h3>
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
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 12 }}>
                <div className="nnn-form-row">
                  <label>Mã bài *</label>
                  <input
                    className="nnn-input nnn-input-wide"
                    value={form.ma_bai}
                    onChange={e => setForm(p => ({ ...p, ma_bai: e.target.value }))}
                  />
                </div>
                <div className="nnn-form-row">
                  <label>Cấp độ</label>
                  <select
                    className="nnn-input nnn-input-wide"
                    value={form.cap_do}
                    onChange={e => setForm(p => ({ ...p, cap_do: e.target.value as any }))}
                  >
                    <option value="A1">A1 (Cơ bản)</option>
                    <option value="A2">A2 (Nâng cao)</option>
                  </select>
                </div>
              </div>

              <div className="nnn-form-row">
                <label>Tên bài học *</label>
                <input
                  className="nnn-input nnn-input-wide"
                  value={form.ten_bai}
                  onChange={e => setForm(p => ({ ...p, ten_bai: e.target.value }))}
                />
              </div>

              <div className="nnn-form-row">
                <label>Trọng tâm phát âm *</label>
                <input
                  className="nnn-input nnn-input-wide"
                  placeholder="vd: Nguyên âm đơn, Phụ âm kép, 6 thanh điệu..."
                  value={form.trong_tam}
                  onChange={e => setForm(p => ({ ...p, trong_tam: e.target.value }))}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
               
                <div className="nnn-form-row">
                  <label>Số âm mẫu</label>
                  <input
                    type="number"
                    className="nnn-input nnn-input-wide"
                    value={form.so_am_mau}
                    onChange={e => setForm(p => ({ ...p, so_am_mau: Number(e.target.value) || 0 }))}
                  />
                </div>
                <div className="nnn-form-row">
                  <label>Số câu bài tập</label>
                  <input
                    type="number"
                    className="nnn-input nnn-input-wide"
                    value={form.so_bai_tap}
                    onChange={e => setForm(p => ({ ...p, so_bai_tap: Number(e.target.value) || 0 }))}
                  />
                </div>
              </div>

              <div className="nnn-form-row">
                <label>Mô tả tóm tắt</label>
                <textarea
                  className="nnn-input nnn-input-wide"
                  rows={2}
                  value={form.mo_ta}
                  onChange={e => setForm(p => ({ ...p, mo_ta: e.target.value }))}
                />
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
                {createModalOpen ? 'Thêm bài học' : 'Lưu thay đổi'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── MODAL: XÓA BÀI HỌC ── */}
      {deleteModalOpen && selectedLesson && (
        <div className="nnn-modal-overlay" onClick={() => setDeleteModalOpen(false)}>
          <div className="nnn-modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 420 }}>
            <div className="nnn-modal-header">
              <h3 style={{ color: '#ef4444' }}>⚠️ Xác nhận xóa bài học</h3>
              <button className="nnn-modal-close" onClick={() => setDeleteModalOpen(false)}>✕</button>
            </div>
            <div className="nnn-modal-body">
              <p>Bạn có chắc chắn muốn xóa bài học <strong>{selectedLesson.ten_bai}</strong> không?</p>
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

