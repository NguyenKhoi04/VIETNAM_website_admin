// ============================================================================
// ngu-phap-nnn.tsx – Quản lý ngữ pháp khu vực Người nước ngoài
// ============================================================================
import React, { useState, useEffect } from 'react'
import PaginationBar, { sortDescByKey } from '../../components/PaginationBar'

export interface NguPhapNNN {
  id: number
  tieu_de: string
  cap_do: 'A1' | 'A2' | 'B1'
  quy_tac: string
  vi_du: string
  bai: string
  so_cau: number
  trang_thai: 'active' | 'inactive'
}

const INITIAL_NGU_PHAP: NguPhapNNN[] = [
  {
    id: 1, tieu_de: 'Câu khẳng định – "là"',
    cap_do: 'A1', quy_tac: 'Chủ ngữ + là + Danh từ',
    vi_du: 'Tôi là học sinh. / Cô ấy là giáo viên.',
    bai: 'P2B4', so_cau: 2, trang_thai: 'active',
  },
  {
    id: 2, tieu_de: 'Câu phủ định – "không"',
    cap_do: 'A1', quy_tac: 'Chủ ngữ + không + Động từ',
    vi_du: 'Tôi không học tiếng Việt. / Anh ấy không uống cà phê.',
    bai: 'P2B4', so_cau: 2, trang_thai: 'active',
  },
  {
    id: 3, tieu_de: 'Câu hỏi Yes/No – "không?"',
    cap_do: 'A1', quy_tac: 'Chủ ngữ + Động từ + không?',
    vi_du: 'Bạn là học sinh không? / Bạn uống cà phê không?',
    bai: 'P2B4', so_cau: 1, trang_thai: 'active',
  },
  {
    id: 4, tieu_de: 'Sở hữu – "của"',
    cap_do: 'A1', quy_tac: 'Danh từ + của + Đại từ',
    vi_du: 'Đây là sách của tôi. / Đó là nhà của anh ấy.',
    bai: 'P2B4', so_cau: 1, trang_thai: 'active',
  },
  {
    id: 5, tieu_de: 'Thì quá khứ – "đã"',
    cap_do: 'A2', quy_tac: 'Chủ ngữ + đã + Động từ',
    vi_du: 'Hôm qua tôi đã đến Hà Nội. / Cô ấy đã làm xong bài tập.',
    bai: 'P3B5', so_cau: 2, trang_thai: 'active',
  },
  {
    id: 6, tieu_de: 'Nguyên nhân – kết quả: "vì…nên…"',
    cap_do: 'A2', quy_tac: 'Vì + Nguyên nhân + nên + Kết quả',
    vi_du: 'Vì trời mưa nên tôi ở nhà.',
    bai: 'P3B5', so_cau: 1, trang_thai: 'active',
  },
  {
    id: 7, tieu_de: 'Sắp xếp câu đơn',
    cap_do: 'A1', quy_tac: 'Chủ ngữ + Động từ + Bổ ngữ + Trạng ngữ',
    vi_du: 'Tôi học tiếng Việt. / Hôm nay trời đẹp.',
    bai: 'P2B4', so_cau: 2, trang_thai: 'active',
  },
  {
    id: 8, tieu_de: 'Sắp xếp câu nâng cao',
    cap_do: 'A2', quy_tac: 'Nhiều thành phần câu phức',
    vi_du: 'Hôm qua tôi đã đến thăm bạn. / Cô ấy rất giỏi tiếng Việt.',
    bai: 'P3B5', so_cau: 2, trang_thai: 'active',
  },
]

export default function NguPhapNNN() {
  const [list, setList] = useState<NguPhapNNN[]>(INITIAL_NGU_PHAP)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<'all' | 'A1' | 'A2'>('all')

  // Modals
  const [showAddModal, setShowAddModal] = useState(false)
  const [editingItem, setEditingItem] = useState<NguPhapNNN | null>(null)
  const [deletingId, setDeletingId] = useState<number | null>(null)

  // Form State
  const [formData, setFormData] = useState<Omit<NguPhapNNN, 'id'>>({
    tieu_de: '',
    cap_do: 'A1',
    quy_tac: '',
    vi_du: '',
    bai: 'P2B4',
    so_cau: 1,
    trang_thai: 'active',
  })

  const [page, setPage] = useState(1)
  const pageSize = 5

  useEffect(() => {
    setPage(1)
  }, [search, filter])

  const filtered = sortDescByKey(
    list.filter(g => {
      const matchSearch =
        g.tieu_de.toLowerCase().includes(search.toLowerCase()) ||
        g.quy_tac.toLowerCase().includes(search.toLowerCase()) ||
        g.vi_du.toLowerCase().includes(search.toLowerCase())
      const matchCap = filter === 'all' || g.cap_do === filter
      return matchSearch && matchCap
    }),
    'id'
  )

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const safePage = Math.min(Math.max(1, page), totalPages)
  const pageData = filtered.slice((safePage - 1) * pageSize, safePage * pageSize)

  // Thêm mới
  const handleOpenAdd = () => {
    setFormData({
      tieu_de: '',
      cap_do: 'A1',
      quy_tac: '',
      vi_du: '',
      bai: 'P2B4',
      so_cau: 1,
      trang_thai: 'active',
    })
    setShowAddModal(true)
  }

  const handleSaveAdd = () => {
    if (!formData.tieu_de.trim() || !formData.quy_tac.trim()) {
      alert('Vui lòng nhập tiêu đề và cấu trúc quy tắc!')
      return
    }
    const newItem: NguPhapNNN = {
      ...formData,
      id: Date.now(),
    }
    setList(prev => [newItem, ...prev])
    setShowAddModal(false)
  }

  // Sửa
  const handleOpenEdit = (item: NguPhapNNN) => {
    setEditingItem(item)
    setFormData({
      tieu_de: item.tieu_de,
      cap_do: item.cap_do,
      quy_tac: item.quy_tac,
      vi_du: item.vi_du,
      bai: item.bai,
      so_cau: item.so_cau,
      trang_thai: item.trang_thai,
    })
  }

  const handleSaveEdit = () => {
    if (!editingItem) return
    setList(prev =>
      prev.map(item =>
        item.id === editingItem.id ? { ...item, ...formData } : item
      )
    )
    setEditingItem(null)
  }

  // Xóa
  const handleDelete = (id: number) => {
    setList(prev => prev.filter(item => item.id !== id))
    setDeletingId(null)
  }

  // Toggle trạng thái
  const toggleStatus = (id: number) => {
    setList(prev =>
      prev.map(item =>
        item.id === id
          ? { ...item, trang_thai: item.trang_thai === 'active' ? 'inactive' : 'active' }
          : item
      )
    )
  }

  return (
    <div className="nnn-admin-page">
      <div className="nnn-admin-header">
        <div>
          <h2 className="nnn-admin-title">📋 Quản lý Ngữ pháp – Người nước ngoài</h2>
          <p className="nnn-admin-desc">Các cấu trúc và quy tắc ngữ pháp tiếng Việt được giảng dạy trong bài tập A1, A2</p>
        </div>
        <button className="nnn-btn nnn-btn-primary" onClick={handleOpenAdd}>
          ＋ Thêm ngữ pháp mới
        </button>
      </div>

      {/* ── Thống kê ── */}
      <div className="nnn-stats-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
        <div className="nnn-stat-card" style={{ '--accent': '#10b981' } as React.CSSProperties}>
          <div className="nnn-stat-icon">📋</div>
          <div className="nnn-stat-value">{list.length}</div>
          <div className="nnn-stat-label">Tổng điểm ngữ pháp</div>
        </div>
        <div className="nnn-stat-card" style={{ '--accent': '#3b82f6' } as React.CSSProperties}>
          <div className="nnn-stat-icon">✅</div>
          <div className="nnn-stat-value">{list.filter(x => x.trang_thai === 'active').length}</div>
          <div className="nnn-stat-label">Đang áp dụng</div>
        </div>
        <div className="nnn-stat-card" style={{ '--accent': '#8b5cf6' } as React.CSSProperties}>
          <div className="nnn-stat-icon">🅰️</div>
          <div className="nnn-stat-value">{list.filter(x => x.cap_do === 'A1').length}</div>
          <div className="nnn-stat-label">Ngữ pháp A1</div>
        </div>
        <div className="nnn-stat-card" style={{ '--accent': '#f59e0b' } as React.CSSProperties}>
          <div className="nnn-stat-icon">🅱️</div>
          <div className="nnn-stat-value">{list.filter(x => x.cap_do === 'A2').length}</div>
          <div className="nnn-stat-label">Ngữ pháp A2</div>
        </div>
      </div>

      {/* ── Bộ lọc ── */}
      <div className="nnn-filter-bar">
        <input
          className="nnn-search-input"
          placeholder="🔍 Tìm theo tiêu đề, quy tắc, ví dụ..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <div className="nnn-filter-btns">
          {(['all', 'A1', 'A2'] as const).map(f => (
            <button
              key={f}
              className={`nnn-filter-btn ${filter === f ? 'is-active' : ''}`}
              onClick={() => setFilter(f)}
            >
              {f === 'all' ? 'Tất cả' : f}
            </button>
          ))}
        </div>
        <span className="nnn-count-badge">{filtered.length} điểm ngữ pháp</span>
      </div>

      {/* ── Bảng ── */}
      <div className="nnn-admin-card">
        <div className="nnn-table-wrap">
          <table className="nnn-table">
            <thead>
              <tr>
                <th style={{ width: 60 }}>ID</th>
                <th>Tiêu đề ngữ pháp</th>
                <th>Cấp độ</th>
                <th>Cấu trúc quy tắc</th>
                <th>Ví dụ thực tế</th>
                <th>Bài</th>
                <th style={{ textAlign: 'center' }}>Số câu</th>
                <th style={{ textAlign: 'center' }}>Trạng thái</th>
                <th style={{ textAlign: 'center', width: 120 }}>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {pageData.map(g => (
                <tr key={g.id} style={{ opacity: g.trang_thai === 'inactive' ? 0.6 : 1 }}>
                  <td style={{ color: 'var(--text-muted)', fontSize: '12px' }}>#{g.id}</td>
                  <td style={{ fontWeight: 700, color: 'var(--primary)' }}>{g.tieu_de}</td>
                  <td>
                    <span className={`nnn-level-badge ${g.cap_do === 'A2' ? 'nnn-level-a2' : ''}`}>
                      {g.cap_do}
                    </span>
                  </td>
                  <td style={{ fontSize: '13px', color: 'var(--text-primary)', maxWidth: '220px', fontFamily: 'monospace' }}>
                    {g.quy_tac}
                  </td>
                  <td style={{ fontSize: '12px', color: 'var(--text-secondary)', maxWidth: '220px' }}>
                    <em>{g.vi_du}</em>
                  </td>
                  <td><code style={{ fontSize: '11px' }}>{g.bai}</code></td>
                  <td style={{ textAlign: 'center' }}>
                    <span style={{ fontWeight: 700, color: 'var(--accent)' }}>{g.so_cau} câu</span>
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <button
                      className="nnn-btn nnn-btn-sm"
                      style={{
                        background: g.trang_thai === 'active' ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)',
                        color: g.trang_thai === 'active' ? '#059669' : '#dc2626',
                        borderColor: g.trang_thai === 'active' ? '#10b981' : '#f87171',
                        fontSize: '11px',
                        cursor: 'pointer',
                      }}
                      onClick={() => toggleStatus(g.id)}
                      title="Bấm để đổi trạng thái"
                    >
                      {g.trang_thai === 'active' ? 'Mở' : 'Đóng'}
                    </button>
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <div style={{ display: 'flex', gap: '6px', justifyContent: 'center' }}>
                      <button
                        className="nnn-btn nnn-btn-sm"
                        style={{ padding: '3px 8px', fontSize: '12px' }}
                        title="Chỉnh sửa ngữ pháp"
                        onClick={() => handleOpenEdit(g)}
                      >
                        ✏️ Sửa
                      </button>
                      <button
                        className="nnn-btn nnn-btn-sm"
                        style={{ padding: '3px 8px', fontSize: '12px', color: '#ef4444', borderColor: '#fca5a5' }}
                        title="Xóa ngữ pháp"
                        onClick={() => setDeletingId(g.id)}
                      >
                        🗑️
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={9} style={{ textAlign: 'center', padding: '32px', color: 'var(--text-muted)' }}>
                    🔍 Không tìm thấy điểm ngữ pháp phù hợp
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <PaginationBar
          page={safePage}
          totalItems={filtered.length}
          pageSize={pageSize}
          unitLabel="điểm ngữ pháp"
          onPageChange={setPage}
        />
      </div>

      {/* ── Modal Thêm ngữ pháp ── */}
      {showAddModal && (
        <div className="nnn-modal-overlay" onClick={() => setShowAddModal(false)}>
          <div className="nnn-modal" onClick={e => e.stopPropagation()}>
            <div className="nnn-modal-header">
              <h3>＋ Thêm điểm ngữ pháp mới</h3>
              <button className="nnn-modal-close" onClick={() => setShowAddModal(false)}>✕</button>
            </div>
            <div className="nnn-modal-body">
              <div className="nnn-form-row">
                <label>Tiêu đề ngữ pháp *</label>
                <input
                  className="nnn-input nnn-input-wide"
                  placeholder="vd: Câu khẳng định – &quot;là&quot;"
                  value={formData.tieu_de}
                  onChange={e => setFormData(p => ({ ...p, tieu_de: e.target.value }))}
                />
              </div>
              <div className="nnn-form-row">
                <label>Cấp độ</label>
                <select
                  className="nnn-input nnn-input-wide"
                  value={formData.cap_do}
                  onChange={e => setFormData(p => ({ ...p, cap_do: e.target.value as any }))}
                >
                  <option value="A1">A1</option>
                  <option value="A2">A2</option>
                  <option value="B1">B1</option>
                </select>
              </div>
              <div className="nnn-form-row">
                <label>Cấu trúc quy tắc *</label>
                <input
                  className="nnn-input nnn-input-wide"
                  placeholder="vd: Chủ ngữ + là + Danh từ"
                  value={formData.quy_tac}
                  onChange={e => setFormData(p => ({ ...p, quy_tac: e.target.value }))}
                />
              </div>
              <div className="nnn-form-row">
                <label>Bài học áp dụng</label>
                <select
                  className="nnn-input nnn-input-wide"
                  value={formData.bai}
                  onChange={e => setFormData(p => ({ ...p, bai: e.target.value }))}
                >
                  <option value="P2B4">Phần 2 – Bài 4 (P2B4)</option>
                  <option value="P3B5">Phần 3 – Bài 5 (P3B5)</option>
                </select>
              </div>
              <div className="nnn-form-row">
                <label>Số lượng câu bài tập liên quan</label>
                <input
                  type="number"
                  className="nnn-input nnn-input-wide"
                  value={formData.so_cau}
                  onChange={e => setFormData(p => ({ ...p, so_cau: Number(e.target.value) || 1 }))}
                />
              </div>
              <div className="nnn-form-row">
                <label>Các câu ví dụ</label>
                <textarea
                  className="nnn-input nnn-input-wide"
                  rows={2}
                  placeholder="Các câu ví dụ cụ thể..."
                  value={formData.vi_du}
                  onChange={e => setFormData(p => ({ ...p, vi_du: e.target.value }))}
                />
              </div>
            </div>
            <div className="nnn-modal-footer">
              <button className="nnn-btn" onClick={() => setShowAddModal(false)}>Huỷ</button>
              <button className="nnn-btn nnn-btn-primary" onClick={handleSaveAdd}>Lưu ngữ pháp</button>
            </div>
          </div>
        </div>
      )}

      {/* ── Modal Sửa ngữ pháp ── */}
      {editingItem && (
        <div className="nnn-modal-overlay" onClick={() => setEditingItem(null)}>
          <div className="nnn-modal" onClick={e => e.stopPropagation()}>
            <div className="nnn-modal-header">
              <h3>✏️ Chỉnh sửa ngữ pháp #{editingItem.id}</h3>
              <button className="nnn-modal-close" onClick={() => setEditingItem(null)}>✕</button>
            </div>
            <div className="nnn-modal-body">
              <div className="nnn-form-row">
                <label>Tiêu đề ngữ pháp *</label>
                <input
                  className="nnn-input nnn-input-wide"
                  value={formData.tieu_de}
                  onChange={e => setFormData(p => ({ ...p, tieu_de: e.target.value }))}
                />
              </div>
              <div className="nnn-form-row">
                <label>Cấp độ</label>
                <select
                  className="nnn-input nnn-input-wide"
                  value={formData.cap_do}
                  onChange={e => setFormData(p => ({ ...p, cap_do: e.target.value as any }))}
                >
                  <option value="A1">A1</option>
                  <option value="A2">A2</option>
                  <option value="B1">B1</option>
                </select>
              </div>
              <div className="nnn-form-row">
                <label>Cấu trúc quy tắc *</label>
                <input
                  className="nnn-input nnn-input-wide"
                  value={formData.quy_tac}
                  onChange={e => setFormData(p => ({ ...p, quy_tac: e.target.value }))}
                />
              </div>
              <div className="nnn-form-row">
                <label>Bài học</label>
                <select
                  className="nnn-input nnn-input-wide"
                  value={formData.bai}
                  onChange={e => setFormData(p => ({ ...p, bai: e.target.value }))}
                >
                  <option value="P2B4">Phần 2 – Bài 4 (P2B4)</option>
                  <option value="P3B5">Phần 3 – Bài 5 (P3B5)</option>
                </select>
              </div>
              <div className="nnn-form-row">
                <label>Số câu áp dụng</label>
                <input
                  type="number"
                  className="nnn-input nnn-input-wide"
                  value={formData.so_cau}
                  onChange={e => setFormData(p => ({ ...p, so_cau: Number(e.target.value) || 1 }))}
                />
              </div>
              <div className="nnn-form-row">
                <label>Các câu ví dụ</label>
                <textarea
                  className="nnn-input nnn-input-wide"
                  rows={2}
                  value={formData.vi_du}
                  onChange={e => setFormData(p => ({ ...p, vi_du: e.target.value }))}
                />
              </div>
            </div>
            <div className="nnn-modal-footer">
              <button className="nnn-btn" onClick={() => setEditingItem(null)}>Huỷ</button>
              <button className="nnn-btn nnn-btn-primary" onClick={handleSaveEdit}>Lưu thay đổi</button>
            </div>
          </div>
        </div>
      )}

      {/* ── Modal Xác nhận xóa ── */}
      {deletingId !== null && (
        <div className="nnn-modal-overlay" onClick={() => setDeletingId(null)}>
          <div className="nnn-modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 400 }}>
            <div className="nnn-modal-header">
              <h3 style={{ color: '#ef4444' }}>⚠️ Xác nhận xóa</h3>
              <button className="nnn-modal-close" onClick={() => setDeletingId(null)}>✕</button>
            </div>
            <div className="nnn-modal-body">
              <p>Bạn có chắc chắn muốn xóa điểm ngữ pháp này không? Thao tác này không thể hoàn tác.</p>
            </div>
            <div className="nnn-modal-footer">
              <button className="nnn-btn" onClick={() => setDeletingId(null)}>Hủy</button>
              <button
                className="nnn-btn"
                style={{ background: '#ef4444', color: 'white', borderColor: 'transparent' }}
                onClick={() => handleDelete(deletingId)}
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
