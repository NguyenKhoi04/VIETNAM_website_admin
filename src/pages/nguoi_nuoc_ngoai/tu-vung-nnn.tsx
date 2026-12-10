// ============================================================================
// tu-vung-nnn.tsx – Quản lý từ vựng khu vực Người nước ngoài
// Đồng bộ song song với MySQL qua API /api/tu-vung (bảng tu_vung)
// ============================================================================
import React, { useState, useEffect } from 'react'
import { API_ENDPOINTS } from '../../config/apiConfig'
import PaginationBar, { sortDescByKey } from '../../components/PaginationBar'

export interface TuVungNNN {
  id: number
  // Các trường chuẩn MySQL (bảng tu_vung)
  bai_hoc_id?: number
  tu_tv?: string
  loai_tu?: 'N' | 'V' | 'ADJ' | 'ADV'
  nghia_en?: string
  am_thanh?: string
  hinh_anh?: string
  thu_tu?: number

  // Các trường song song giao diện
  tu: string
  phien_am: string
  nghia: string
  cap_do: 'A1' | 'A2' | 'B1'
  chu_de: string
  vi_du: string
  bai: string
  trang_thai: 'active' | 'inactive'
}

export function mapRowToTuVung(row: any): TuVungNNN {
  return {
    id: Number(row.id) || Date.now(),
    bai_hoc_id: Number(row.bai_hoc_id) || 1,
    tu_tv: row.tu_tv || row.tu || '',
    loai_tu: row.loai_tu || 'N',
    nghia_en: row.nghia_en || row.nghia || '',
    am_thanh: row.am_thanh || '',
    hinh_anh: row.hinh_anh || '',
    thu_tu: Number(row.thu_tu) || 1,

    // Giao diện
    tu: row.tu_tv || row.tu || '',
    phien_am: row.phien_am || '',
    nghia: row.nghia_en || row.nghia || '',
    cap_do: row.cap_do || 'A1',
    chu_de: row.chu_de || (row.loai_tu === 'V' ? 'Hành động' : row.loai_tu === 'ADJ' ? 'Tính từ' : 'Từ vựng'),
    vi_du: row.vi_du || '',
    bai: row.bai || (row.bai_hoc_id ? `Bài ${row.bai_hoc_id}` : 'P2B4'),
    trang_thai: row.trang_thai === 0 || row.trang_thai === 'inactive' ? 'inactive' : 'active',
  }
}

const INITIAL_TU_VUNG: TuVungNNN[] = [
  { id: 1,  tu: 'xin chào',    phien_am: 'xin tʃào',  nghia: 'Hello',        cap_do: 'A1', chu_de: 'Chào hỏi',    vi_du: 'Xin chào, tôi là Lan.',          bai: 'P2B4', trang_thai: 'active' },
  { id: 2,  tu: 'cảm ơn',      phien_am: 'kảm ɤn',    nghia: 'Thank you',    cap_do: 'A1', chu_de: 'Lịch sự',     vi_du: 'Cảm ơn bạn rất nhiều!',          bai: 'P2B4', trang_thai: 'active' },
  { id: 3,  tu: 'học',         phien_am: 'hɔk',        nghia: 'To study',     cap_do: 'A1', chu_de: 'Hành động',   vi_du: 'Tôi học tiếng Việt.',             bai: 'P2B4', trang_thai: 'active' },
  { id: 4,  tu: 'ăn',          phien_am: 'aːn',        nghia: 'To eat',       cap_do: 'A1', chu_de: 'Hành động',   vi_du: 'Buổi sáng tôi ăn cơm.',          bai: 'P2B4', trang_thai: 'active' },
  { id: 5,  tu: 'uống',        phien_am: 'uŋ',         nghia: 'To drink',     cap_do: 'A1', chu_de: 'Hành động',   vi_du: 'Anh ấy uống nước.',               bai: 'P2B4', trang_thai: 'active' },
  { id: 6,  tu: 'quyển sách',  phien_am: 'kuiɛn ʂak',  nghia: 'Book',         cap_do: 'A1', chu_de: 'Đồ vật',      vi_du: 'Đây là quyển sách của tôi.',     bai: 'P2B4', trang_thai: 'active' },
  { id: 7,  tu: 'người',       phien_am: 'ŋɯɤi',       nghia: 'Person',       cap_do: 'A1', chu_de: 'Danh từ',     vi_du: 'Cô ấy là người Việt Nam.',        bai: 'P2B4', trang_thai: 'active' },
  { id: 8,  tu: 'bệnh viện',   phien_am: 'beɲ viɛn',   nghia: 'Hospital',     cap_do: 'A2', chu_de: 'Địa điểm',    vi_du: 'Tôi đến bệnh viện khám bệnh.',   bai: 'P3B5', trang_thai: 'active' },
  { id: 9,  tu: 'đắt',         phien_am: 'ɗat',         nghia: 'Expensive',    cap_do: 'A2', chu_de: 'Tính từ',     vi_du: 'Cái này đắt quá!',                bai: 'P3B5', trang_thai: 'active' },
  { id: 10, tu: 'lạnh',        phien_am: 'laɲ',         nghia: 'Cold',         cap_do: 'A2', chu_de: 'Tính từ',     vi_du: 'Hôm nay trời lạnh.',              bai: 'P3B5', trang_thai: 'active' },
]

export default function TuVungNNN() {
  const [list, setList] = useState<TuVungNNN[]>(INITIAL_TU_VUNG)
  const [loading, setLoading] = useState(false)
  const [dbSyncStatus, setDbSyncStatus] = useState<'idle' | 'syncing' | 'connected' | 'offline'>('idle')
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<'all' | 'A1' | 'A2'>('all')

  // Modals
  const [showAddModal, setShowAddModal] = useState(false)
  const [editingItem, setEditingItem] = useState<TuVungNNN | null>(null)
  const [deletingId, setDeletingId] = useState<number | null>(null)

  // Form state
  const [formData, setFormData] = useState<Omit<TuVungNNN, 'id'>>({
    tu: '',
    phien_am: '',
    nghia: '',
    cap_do: 'A1',
    chu_de: 'Chung',
    vi_du: '',
    bai: 'P2B4',
    trang_thai: 'active',
  })

  // ── 1. TẢI DỮ LIỆU TỪ MYSQL (GET /api/tu-vung) ──
  const fetchVocabFromDB = async () => {
    setLoading(true)
    setDbSyncStatus('syncing')
    try {
      const res = await fetch(API_ENDPOINTS.TU_VUNG_NN)
      if (!res.ok) throw new Error('Không thể tải dữ liệu từ máy chủ')
      const data = await res.json()
      if (Array.isArray(data) && data.length > 0) {
        setList(data.map(mapRowToTuVung))
        setDbSyncStatus('connected')
      } else {
        setDbSyncStatus('connected')
      }
    } catch {
      setDbSyncStatus('offline')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchVocabFromDB()
  }, [])

  // ── ĐỒNG BỘ GỐC LÊN MYSQL ──
  const handleSyncSeedToDB = async () => {
    setDbSyncStatus('syncing')
    try {
      for (const item of INITIAL_TU_VUNG) {
        await fetch(API_ENDPOINTS.TU_VUNG_NN, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            bai_hoc_id: item.bai === 'P3B5' ? 2 : 1,
            tu_tv: item.tu,
            loai_tu: item.chu_de === 'Hành động' ? 'V' : item.chu_de === 'Tính từ' ? 'ADJ' : 'N',
            nghia_en: item.nghia,
            vi_du: item.vi_du,
            thu_tu: item.id,
          }),
        })
      }
      await fetchVocabFromDB()
      alert('Đồng bộ danh sách từ vựng thành công!')
    } catch {
      alert('Lỗi đồng bộ dữ liệu. Vui lòng thử lại sau!')
    }
  }

  const [page, setPage] = useState(1)
  const pageSize = 5

  useEffect(() => {
    setPage(1)
  }, [search, filter])

  const filtered = sortDescByKey(
    list.filter(t => {
      const matchSearch =
        t.tu.toLowerCase().includes(search.toLowerCase()) ||
        t.nghia.toLowerCase().includes(search.toLowerCase()) ||
        t.chu_de.toLowerCase().includes(search.toLowerCase())
      const matchCap = filter === 'all' || t.cap_do === filter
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
      tu: '',
      phien_am: '',
      nghia: '',
      cap_do: 'A1',
      chu_de: 'Chung',
      vi_du: '',
      bai: 'P2B4',
      trang_thai: 'active',
    })
    setShowAddModal(true)
  }

  const handleSaveAdd = async () => {
    if (!formData.tu.trim() || !formData.nghia.trim()) {
      alert('Vui lòng nhập từ vựng và nghĩa!')
      return
    }

    try {
      const res = await fetch(API_ENDPOINTS.TU_VUNG_NN, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bai_hoc_id: formData.bai === 'P3B5' ? 2 : 1,
          tu_tv: formData.tu,
          loai_tu: formData.chu_de === 'Hành động' ? 'V' : formData.chu_de === 'Tính từ' ? 'ADJ' : 'N',
          nghia_en: formData.nghia,
          vi_du: formData.vi_du,
          thu_tu: list.length + 1,
        }),
      })
      const result = await res.json()
      const newId = result.id || Date.now()

      const newItem: TuVungNNN = {
        ...formData,
        id: newId,
        tu_tv: formData.tu,
        nghia_en: formData.nghia,
      }
      setList(prev => [newItem, ...prev])
      setShowAddModal(false)
    } catch {
      const newItem: TuVungNNN = { ...formData, id: Date.now() }
      setList(prev => [newItem, ...prev])
      setShowAddModal(false)
    }
  }

  // Sửa
  const handleOpenEdit = (item: TuVungNNN) => {
    setEditingItem(item)
    setFormData({
      tu: item.tu,
      phien_am: item.phien_am,
      nghia: item.nghia,
      cap_do: item.cap_do,
      chu_de: item.chu_de,
      vi_du: item.vi_du,
      bai: item.bai,
      trang_thai: item.trang_thai,
    })
  }

  const handleSaveEdit = async () => {
    if (!editingItem) return

    try {
      await fetch(`${API_ENDPOINTS.TU_VUNG_NN}/${editingItem.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tu_tv: formData.tu,
          nghia_en: formData.nghia,
          loai_tu: formData.chu_de === 'Hành động' ? 'V' : formData.chu_de === 'Tính từ' ? 'ADJ' : 'N',
          vi_du: formData.vi_du,
        }),
      })
    } catch (err) {
      console.warn('Lỗi cập nhật MySQL:', err)
    }

    setList(prev =>
      prev.map(item =>
        item.id === editingItem.id ? { ...item, ...formData, tu_tv: formData.tu, nghia_en: formData.nghia } : item
      )
    )
    setEditingItem(null)
  }

  // Xóa
  const handleDelete = async (id: number) => {
    try {
      await fetch(`${API_ENDPOINTS.TU_VUNG_NN}/${id}`, {
        method: 'DELETE',
      })
    } catch (err) {
      console.warn('Lỗi xóa MySQL:', err)
    }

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
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <h2 className="nnn-admin-title">🔤 Quản lý Từ vựng – Người nước ngoài</h2>
            {dbSyncStatus === 'connected' ? (
              <span className="nnn-badge-sync" style={{ background: 'rgba(16,185,129,0.15)', color: '#059669', padding: '4px 8px', borderRadius: 6, fontSize: 11, fontWeight: 700 }}>
                🟢 Đã kết nối
              </span>
            ) : dbSyncStatus === 'syncing' ? (
              <span className="nnn-badge-sync" style={{ background: 'rgba(59,130,246,0.15)', color: '#2563eb', padding: '4px 8px', borderRadius: 6, fontSize: 11, fontWeight: 700 }}>
                🔄 Đang nạp...
              </span>
            ) : (
              <span className="nnn-badge-sync" style={{ background: 'rgba(245,158,11,0.15)', color: '#d97706', padding: '4px 8px', borderRadius: 6, fontSize: 11, fontWeight: 700 }}>
                ⚠️ Dữ liệu nội bộ
              </span>
            )}
          </div>
          <p className="nnn-admin-desc">Quản lý kho từ vựng học tiếng Việt dành cho người nước ngoài</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="nnn-btn" onClick={fetchVocabFromDB} title="Tải lại" disabled={loading}>
            🔄 Làm mới
          </button>
          <button className="nnn-btn" onClick={handleSyncSeedToDB} title="Khởi tạo hoặc đồng bộ từ vựng">
            ☁️ Đồng bộ
          </button>
          <button className="nnn-btn nnn-btn-primary" onClick={handleOpenAdd}>
            ＋ Thêm từ vựng mới
          </button>
        </div>
      </div>

      {/* ── Thống kê nhanh ── */}
      <div className="nnn-stats-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
        <div className="nnn-stat-card" style={{ '--accent': '#3b82f6' } as React.CSSProperties}>
          <div className="nnn-stat-icon">📚</div>
          <div className="nnn-stat-value">{list.length}</div>
          <div className="nnn-stat-label">Tổng số từ</div>
        </div>
        <div className="nnn-stat-card" style={{ '--accent': '#10b981' } as React.CSSProperties}>
          <div className="nnn-stat-icon">✅</div>
          <div className="nnn-stat-value">{list.filter(x => x.trang_thai === 'active').length}</div>
          <div className="nnn-stat-label">Đang hiển thị</div>
        </div>
        <div className="nnn-stat-card" style={{ '--accent': '#8b5cf6' } as React.CSSProperties}>
          <div className="nnn-stat-icon">🅰️</div>
          <div className="nnn-stat-value">{list.filter(x => x.cap_do === 'A1').length}</div>
          <div className="nnn-stat-label">Từ vựng A1</div>
        </div>
        <div className="nnn-stat-card" style={{ '--accent': '#f59e0b' } as React.CSSProperties}>
          <div className="nnn-stat-icon">🅱️</div>
          <div className="nnn-stat-value">{list.filter(x => x.cap_do === 'A2').length}</div>
          <div className="nnn-stat-label">Từ vựng A2</div>
        </div>
      </div>

      {/* ── Bộ lọc ── */}
      <div className="nnn-filter-bar">
        <input
          className="nnn-search-input"
          placeholder="🔍 Tìm từ vựng, nghĩa, chủ đề..."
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
        <span className="nnn-count-badge">{filtered.length} từ</span>
      </div>

      {/* ── Bảng dữ liệu ── */}
      <div className="nnn-admin-card">
        <div className="nnn-table-wrap">
          <table className="nnn-table">
            <thead>
              <tr>
                <th style={{ width: 60 }}>ID</th>
                <th>Từ vựng</th>
                <th>Phiên âm</th>
                <th>Nghĩa</th>
                <th>Cấp độ</th>
                <th>Chủ đề</th>
                <th>Ví dụ</th>
                <th>Bài</th>
                <th style={{ textAlign: 'center' }}>Trạng thái</th>
                <th style={{ textAlign: 'center', width: 120 }}>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {pageData.map(t => (
                <tr key={t.id} style={{ opacity: t.trang_thai === 'inactive' ? 0.6 : 1 }}>
                  <td style={{ color: 'var(--text-muted)', fontSize: '12px' }}>#{t.id}</td>
                  <td style={{ fontWeight: 700, color: 'var(--primary)' }}>{t.tu}</td>
                  <td style={{ fontFamily: 'monospace', color: 'var(--text-muted)' }}>{t.phien_am}</td>
                  <td><strong>{t.nghia}</strong></td>
                  <td>
                    <span className={`nnn-level-badge ${t.cap_do === 'A2' ? 'nnn-level-a2' : ''}`}>
                      {t.cap_do}
                    </span>
                  </td>
                  <td><span className="nnn-chip-tag">{t.chu_de}</span></td>
                  <td style={{ fontSize: '12px', color: 'var(--text-muted)', maxWidth: '200px' }}>{t.vi_du}</td>
                  <td><code style={{ fontSize: '11px' }}>{t.bai}</code></td>
                  <td style={{ textAlign: 'center' }}>
                    <button
                      className="nnn-btn nnn-btn-sm"
                      style={{
                        background: t.trang_thai === 'active' ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)',
                        color: t.trang_thai === 'active' ? '#059669' : '#dc2626',
                        borderColor: t.trang_thai === 'active' ? '#10b981' : '#f87171',
                        fontSize: '11px',
                        cursor: 'pointer',
                      }}
                      onClick={() => toggleStatus(t.id)}
                      title="Bấm để đổi trạng thái"
                    >
                      {t.trang_thai === 'active' ? 'Mở' : 'Đóng'}
                    </button>
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <div style={{ display: 'flex', gap: '6px', justifyContent: 'center' }}>
                      <button
                        className="nnn-btn nnn-btn-sm"
                        style={{ padding: '3px 8px', fontSize: '12px' }}
                        title="Chỉnh sửa từ vựng"
                        onClick={() => handleOpenEdit(t)}
                      >
                        ✏️ Sửa
                      </button>
                      <button
                        className="nnn-btn nnn-btn-sm"
                        style={{ padding: '3px 8px', fontSize: '12px', color: '#ef4444', borderColor: '#fca5a5' }}
                        title="Xóa từ vựng"
                        onClick={() => setDeletingId(t.id)}
                      >
                        🗑️
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={10} style={{ textAlign: 'center', padding: '32px', color: 'var(--text-muted)' }}>
                    🔍 Không tìm thấy từ vựng phù hợp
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
          unitLabel="từ vựng"
          onPageChange={setPage}
        />
      </div>

      {/* ── Modal Thêm từ vựng ── */}
      {showAddModal && (
        <div className="nnn-modal-overlay" onClick={() => setShowAddModal(false)}>
          <div className="nnn-modal" onClick={e => e.stopPropagation()}>
            <div className="nnn-modal-header">
              <h3>＋ Thêm từ vựng mới</h3>
              <button className="nnn-modal-close" onClick={() => setShowAddModal(false)}>✕</button>
            </div>
            <div className="nnn-modal-body">
              <div className="nnn-form-row">
                <label>Từ vựng *</label>
                <input
                  className="nnn-input nnn-input-wide"
                  placeholder="vd: xin chào"
                  value={formData.tu}
                  onChange={e => setFormData(p => ({ ...p, tu: e.target.value }))}
                />
              </div>
              <div className="nnn-form-row">
                <label>Phiên âm</label>
                <input
                  className="nnn-input nnn-input-wide"
                  placeholder="vd: xin tʃào"
                  value={formData.phien_am}
                  onChange={e => setFormData(p => ({ ...p, phien_am: e.target.value }))}
                />
              </div>
              <div className="nnn-form-row">
                <label>Nghĩa tiếng Anh/Dịch *</label>
                <input
                  className="nnn-input nnn-input-wide"
                  placeholder="vd: Hello"
                  value={formData.nghia}
                  onChange={e => setFormData(p => ({ ...p, nghia: e.target.value }))}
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
                <label>Chủ đề</label>
                <input
                  className="nnn-input nnn-input-wide"
                  placeholder="vd: Chào hỏi, Ẩm thực..."
                  value={formData.chu_de}
                  onChange={e => setFormData(p => ({ ...p, chu_de: e.target.value }))}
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
                <label>Ví dụ minh họa</label>
                <input
                  className="nnn-input nnn-input-wide"
                  placeholder="Câu ví dụ thực tế..."
                  value={formData.vi_du}
                  onChange={e => setFormData(p => ({ ...p, vi_du: e.target.value }))}
                />
              </div>
            </div>
            <div className="nnn-modal-footer">
              <button className="nnn-btn" onClick={() => setShowAddModal(false)}>Huỷ</button>
              <button className="nnn-btn nnn-btn-primary" onClick={handleSaveAdd}>Lưu từ vựng</button>
            </div>
          </div>
        </div>
      )}

      {/* ── Modal Chỉnh sửa từ vựng ── */}
      {editingItem && (
        <div className="nnn-modal-overlay" onClick={() => setEditingItem(null)}>
          <div className="nnn-modal" onClick={e => e.stopPropagation()}>
            <div className="nnn-modal-header">
              <h3>✏️ Chỉnh sửa từ vựng #{editingItem.id}</h3>
              <button className="nnn-modal-close" onClick={() => setEditingItem(null)}>✕</button>
            </div>
            <div className="nnn-modal-body">
              <div className="nnn-form-row">
                <label>Từ vựng *</label>
                <input
                  className="nnn-input nnn-input-wide"
                  value={formData.tu}
                  onChange={e => setFormData(p => ({ ...p, tu: e.target.value }))}
                />
              </div>
              <div className="nnn-form-row">
                <label>Phiên âm</label>
                <input
                  className="nnn-input nnn-input-wide"
                  value={formData.phien_am}
                  onChange={e => setFormData(p => ({ ...p, phien_am: e.target.value }))}
                />
              </div>
              <div className="nnn-form-row">
                <label>Nghĩa dịch *</label>
                <input
                  className="nnn-input nnn-input-wide"
                  value={formData.nghia}
                  onChange={e => setFormData(p => ({ ...p, nghia: e.target.value }))}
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
                <label>Chủ đề</label>
                <input
                  className="nnn-input nnn-input-wide"
                  value={formData.chu_de}
                  onChange={e => setFormData(p => ({ ...p, chu_de: e.target.value }))}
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
                <label>Ví dụ</label>
                <input
                  className="nnn-input nnn-input-wide"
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
              <p>Bạn có chắc chắn muốn xóa từ vựng này không? Thao tác này không thể hoàn tác.</p>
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
