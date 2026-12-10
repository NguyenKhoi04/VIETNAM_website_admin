// ============================================================================
// phan-bai-nn.tsx – Quản lý các Phần bài học (bảng phan_bai_nn)
// Dành cho: Phân vùng Người nước ngoài
// Đồng bộ trực tiếp với MySQL qua API /api/phan-bai-nn
// ============================================================================
import React, { useState, useEffect } from 'react'
import { API_ENDPOINTS } from '../../config/apiConfig'
import { PhanBaiNNModel, BaiHocNNModel } from './types'
import './nguoi_nuoc_ngoai_admin.css'
import PaginationBar, { sortDescByKey } from '../../components/PaginationBar'

// Dữ liệu mẫu khởi tạo dự phòng nếu MySQL trống
const INITIAL_PHAN_BAI: (PhanBaiNNModel & { ma_bai?: string })[] = [
  { id: 1, bai_hoc_id: 1, so_phan: 1, ten_phan_vn: 'Phần 1: Khởi động và nhận biết 12 nguyên âm đơn', ten_phan_en: 'Part 1: Warm-up & 12 Single Vowels', noi_dung: 'Nhận diện khẩu hình môi và bảng chữ cái nguyên âm: a, ă, â, e, ê, i, o, ô, ơ, u, ư, y.', ma_bai: 'P201' },
  { id: 2, bai_hoc_id: 1, so_phan: 2, ten_phan_vn: 'Phần 2: Quy tắc mở khẩu hình & 3 nguyên âm đôi', ten_phan_en: 'Part 2: Mouth Shapes & 3 Diphthongs', noi_dung: 'Cách phát âm nguyên âm đôi biến đổi âm cuối: ia/iê/yê, ưa/ươ, ua/uô trong tiếng Việt.', ma_bai: 'P201' },
  { id: 3, bai_hoc_id: 1, so_phan: 3, ten_phan_vn: 'Phần 3: Luyện tập ghép âm và đọc mẫu câu', ten_phan_en: 'Part 3: Syllable Blending & Sample Sentences', noi_dung: 'Luyện tập phát âm từ vựng chứa nguyên âm đơn và đôi qua audio phát âm mẫu.', ma_bai: 'P201' },
  { id: 4, bai_hoc_id: 1, so_phan: 4, ten_phan_vn: 'Phần 4: Bài tập củng cố nhận biết âm thanh', ten_phan_en: 'Part 4: Listening Reinforcement Exercises', noi_dung: 'Trắc nghiệm phân biệt nguyên âm ngắn và nguyên âm dài (a - ă, o - ô, u - ư).', ma_bai: 'P201' },

  { id: 5, bai_hoc_id: 2, so_phan: 1, ten_phan_vn: 'Phần 1: Bảng 17 phụ âm đơn tiếng Việt', ten_phan_en: 'Part 1: 17 Single Consonants', noi_dung: 'Vị trí đặt lưỡi và cách bật hơi của các phụ âm: b, c, d, đ, g, h, k, l, m, n, p, r, s, t, v, x.', ma_bai: 'P202' },
  { id: 6, bai_hoc_id: 2, so_phan: 2, ten_phan_vn: 'Phần 2: 11 phụ âm kép và các âm dễ nhầm lẫn', ten_phan_en: 'Part 2: 11 Double Consonants', noi_dung: 'Luyện phân biệt chuẩn xác các cặp phụ âm: tr - ch, s - x, d - đ, ng - ngh, g - gh.', ma_bai: 'P202' },
  { id: 7, bai_hoc_id: 2, so_phan: 3, ten_phan_vn: 'Phần 3: Ghép phụ âm với nguyên âm và đọc từ', ten_phan_en: 'Part 3: Word Reading Practice', noi_dung: 'Thực hành đọc từ vựng giao tiếp thực tế chứa các phụ âm kép thường gặp.', ma_bai: 'P202' },

  { id: 8, bai_hoc_id: 3, so_phan: 1, ten_phan_vn: 'Phần 1: Giới thiệu hệ thống 6 thanh điệu', ten_phan_en: 'Part 1: The 6 Vietnamese Tones', noi_dung: 'Biểu đồ cao độ và độ dài của 6 thanh: Ngang, Huyền, Sắc, Hỏi, Ngã, Nặng.', ma_bai: 'P203' },
  { id: 9, bai_hoc_id: 3, so_phan: 2, ten_phan_vn: 'Phần 2: Quy tắc đánh dấu thanh và biến điệu', ten_phan_en: 'Part 2: Tone Mark Placement & Pitch Contour', noi_dung: 'Vị trí đánh dấu thanh trên nguyên âm chính và cách nhận diện âm sắc đặc thù.', ma_bai: 'P203' },
  { id: 10, bai_hoc_id: 3, so_phan: 3, ten_phan_vn: 'Phần 3: Luyện phân biệt thanh Hỏi và thanh Ngã', ten_phan_en: 'Part 3: Distinguishing Hỏi and Ngã Tones', noi_dung: 'Phương pháp luyện thanh điệu khó nhất đối với người nước ngoài: hỏi và ngã.', ma_bai: 'P203' },

  { id: 11, bai_hoc_id: 5, so_phan: 1, ten_phan_vn: 'Phần 1: Từ vựng chào hỏi và đại từ xưng hô', ten_phan_en: 'Part 1: Greeting Vocabulary & Pronouns', noi_dung: 'Các đại từ xưng hô lịch sự theo tuổi tác: anh, chị, em, cô, chú, bác, cháu.', ma_bai: 'C001' },
  { id: 12, bai_hoc_id: 5, so_phan: 2, ten_phan_vn: 'Phần 2: Mẫu câu hỏi tên và giới thiệu bản thân', ten_phan_en: 'Part 2: Name Asking & Self Introduction', noi_dung: 'Cấu trúc: "Xin lỗi, anh tên là gì?", "Tôi tên là...", "Rất vui được gặp bạn".', ma_bai: 'C001' },
  { id: 13, bai_hoc_id: 5, so_phan: 3, ten_phan_vn: 'Phần 3: Đối thoại tình huống thực tế tại sân bay', ten_phan_en: 'Part 3: Airport Arrival Dialogue', noi_dung: 'Đoạn đối thoại mẫu giữa du khách nước ngoài và người hướng dẫn viên Việt Nam.', ma_bai: 'C001' },
  { id: 14, bai_hoc_id: 5, so_phan: 4, ten_phan_vn: 'Phần 4: Thực hành đóng vai giao tiếp', ten_phan_en: 'Part 4: Role-play Communication Practice', noi_dung: 'Bài tập nhập vai giao tiếp phản xạ nhanh khi làm quen với bạn bè mới.', ma_bai: 'C001' },
]

export default function PhanBaiNN() {
  const [list, setList] = useState<any[]>(INITIAL_PHAN_BAI)
  const [lessons, setLessons] = useState<BaiHocNNModel[]>([])
  const [loading, setLoading] = useState(false)
  const [dbStatus, setDbStatus] = useState<'connected' | 'syncing' | 'offline'>('offline')

  // Bộ lọc
  const [search, setSearch] = useState('')
  const [selectedBaiHocId, setSelectedBaiHocId] = useState<number | 'all'>('all')

  // Modals state
  const [createModalOpen, setCreateModalOpen] = useState(false)
  const [editModalOpen, setEditModalOpen] = useState(false)
  const [detailModalOpen, setDetailModalOpen] = useState(false)
  const [deleteModalOpen, setDeleteModalOpen] = useState(false)
  const [selectedItem, setSelectedItem] = useState<any | null>(null)

  // Form State
  const [formData, setFormData] = useState({
    bai_hoc_id: 1,
    so_phan: 1,
    ten_phan_vn: '',
    ten_phan_en: '',
    noi_dung: '',
  })

  // ── 1. TẢI DANH SÁCH BÀI HỌC (để hiển thị dropdown) ──
  const fetchLessons = async () => {
    try {
      const res = await fetch(API_ENDPOINTS.BAI_HOC_NN)
      if (res.ok) {
        const data = await res.json()
        if (Array.isArray(data) && data.length > 0) {
          setLessons(data)
        }
      }
    } catch {}
  }

  // ── 2. TẢI DANH SÁCH PHẦN BÀI TỪ MYSQL (GET /api/phan-bai-nn) ──
  const fetchPhanBaiFromDB = async () => {
    setLoading(true)
    setDbStatus('syncing')
    try {
      const url =
        selectedBaiHocId === 'all'
          ? API_ENDPOINTS.PHAN_BAI_NN
          : `${API_ENDPOINTS.PHAN_BAI_NN}?bai_hoc_id=${selectedBaiHocId}`

      const res = await fetch(url)
      if (!res.ok) throw new Error('Network error')
      const data = await res.json()
      if (Array.isArray(data) && data.length > 0) {
        setList(data)
        setDbStatus('connected')
      } else {
        setDbStatus('connected')
      }
    } catch {
      setDbStatus('offline')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchLessons()
  }, [])

  useEffect(() => {
    fetchPhanBaiFromDB()
  }, [selectedBaiHocId])

  // ── 3. ĐỒNG BỘ DỮ LIỆU MẪU LÊN MYSQL ──
  const handleSyncSeedToDB = async () => {
    setLoading(true)
    try {
      for (const item of INITIAL_PHAN_BAI) {
        await fetch(API_ENDPOINTS.PHAN_BAI_NN, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            bai_hoc_id: item.bai_hoc_id,
            so_phan: item.so_phan,
            ten_phan_vn: item.ten_phan_vn,
            ten_phan_en: item.ten_phan_en,
            noi_dung: item.noi_dung,
          }),
        })
      }
      await fetchPhanBaiFromDB()
      alert('Đồng bộ danh sách phần bài học thành công!')
    } catch {
      alert('Lỗi nạp phần bài học. Vui lòng thử lại sau!')
    } finally {
      setLoading(false)
    }
  }

  // ── 4. THÊM MỚI PHẦN BÀI (POST /api/phan-bai-nn) ──
  const handleOpenCreate = () => {
    const curLessonId = selectedBaiHocId === 'all' ? (lessons[0]?.id || 1) : Number(selectedBaiHocId)
    const existingParts = list.filter(p => Number(p.bai_hoc_id) === curLessonId)
    const nextSoPhan = existingParts.length + 1

    setFormData({
      bai_hoc_id: curLessonId,
      so_phan: nextSoPhan,
      ten_phan_vn: `Phần ${nextSoPhan}: `,
      ten_phan_en: `Part ${nextSoPhan}: `,
      noi_dung: '',
    })
    setCreateModalOpen(true)
  }

  const handleSaveCreate = async () => {
    if (!formData.ten_phan_vn.trim()) {
      alert('Vui lòng nhập tên phần bài tiếng Việt!')
      return
    }

    try {
      const res = await fetch(API_ENDPOINTS.PHAN_BAI_NN, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })
      const result = await res.json()
      const newId = result.id || Date.now()

      const matchLesson = lessons.find(l => l.id === Number(formData.bai_hoc_id))
      const newItem = {
        ...formData,
        id: newId,
        ma_bai: matchLesson?.ma_bai || `BH${formData.bai_hoc_id}`,
        ten_bai_vn: matchLesson?.ten_bai_vn,
      }
      setList(prev => [...prev, newItem])
      setCreateModalOpen(false)
    } catch {
      const newItem = { ...formData, id: Date.now() }
      setList(prev => [...prev, newItem])
      setCreateModalOpen(false)
    }
  }

  // ── 5. SỬA PHẦN BÀI (PUT /api/phan-bai-nn/:id) ──
  const handleOpenEdit = (item: any) => {
    setSelectedItem(item)
    setFormData({
      bai_hoc_id: item.bai_hoc_id,
      so_phan: item.so_phan,
      ten_phan_vn: item.ten_phan_vn,
      ten_phan_en: item.ten_phan_en || '',
      noi_dung: item.noi_dung || '',
    })
    setEditModalOpen(true)
  }

  const handleSaveEdit = async () => {
    if (!selectedItem) return

    try {
      await fetch(`${API_ENDPOINTS.PHAN_BAI_NN}/${selectedItem.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          so_phan: formData.so_phan,
          ten_phan_vn: formData.ten_phan_vn,
          ten_phan_en: formData.ten_phan_en,
          noi_dung: formData.noi_dung,
        }),
      })
    } catch (err) {
      console.warn('Lỗi cập nhật MySQL:', err)
    }

    setList(prev =>
      prev.map(i => (i.id === selectedItem.id ? { ...i, ...formData } : i))
    )
    setEditModalOpen(false)
  }

  // ── 6. XÓA PHẦN BÀI (DELETE /api/phan-bai-nn/:id) ──
  const handleConfirmDelete = async () => {
    if (!selectedItem) return

    try {
      await fetch(`${API_ENDPOINTS.PHAN_BAI_NN}/${selectedItem.id}`, {
        method: 'DELETE',
      })
    } catch (err) {
      console.warn('Lỗi xóa MySQL:', err)
    }

    setList(prev => prev.filter(i => i.id !== selectedItem.id))
    setDeleteModalOpen(false)
  }

  const [page, setPage] = useState(1)
  const pageSize = 5

  useEffect(() => {
    setPage(1)
  }, [search, selectedBaiHocId])

  // Lọc tìm kiếm & sắp xếp từ lớn đến nhỏ
  const filtered = sortDescByKey(
    list.filter(item => {
      const matchSearch =
        (item.ten_phan_vn || '').toLowerCase().includes(search.toLowerCase()) ||
        (item.ten_phan_en || '').toLowerCase().includes(search.toLowerCase()) ||
        (item.noi_dung || '').toLowerCase().includes(search.toLowerCase()) ||
        (item.ma_bai || '').toLowerCase().includes(search.toLowerCase())

      const matchLesson =
        selectedBaiHocId === 'all' || Number(item.bai_hoc_id) === Number(selectedBaiHocId)

      return matchSearch && matchLesson
    }),
    'id'
  )

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const safePage = Math.min(Math.max(1, page), totalPages)
  const pageData = filtered.slice((safePage - 1) * pageSize, safePage * pageSize)

  // Thống kê
  const totalCount = list.length
  const lessonSet = new Set(list.map(i => i.bai_hoc_id))
  const totalLessonsCovered = lessonSet.size

  return (
    <div className="nnn-admin-container">
      {/* ── Topbar ── */}
      <div className="nnn-admin-topbar">
        <div className="nnn-topbar-left">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <h2 className="nnn-admin-main-title">
              📑 Quản lý Phần bài học – Người nước ngoài
            </h2>
            {dbStatus === 'connected' ? (
              <span className="nnn-badge-sync" style={{ background: 'rgba(16,185,129,0.15)', color: '#059669', padding: '4px 8px', borderRadius: 6, fontSize: 11, fontWeight: 700 }}>
                🟢 Đã kết nối
              </span>
            ) : dbStatus === 'syncing' ? (
              <span className="nnn-badge-sync" style={{ background: 'rgba(59,130,246,0.15)', color: '#2563eb', padding: '4px 8px', borderRadius: 6, fontSize: 11, fontWeight: 700 }}>
                🔄 Đang tải...
              </span>
            ) : (
              <span className="nnn-badge-sync" style={{ background: 'rgba(245,158,11,0.15)', color: '#d97706', padding: '4px 8px', borderRadius: 6, fontSize: 11, fontWeight: 700 }}>
                ⚠️ Dữ liệu nội bộ
              </span>
            )}
          </div>
          <p className="nnn-admin-subtitle">
            Quản trị các phần nội dung nhỏ (Part 1, 2, 3...) bên trong từng bài học
          </p>
        </div>

        <div className="nnn-topbar-actions" style={{ display: 'flex', gap: 8 }}>
          <button className="nnn-btn" onClick={fetchPhanBaiFromDB} title="Tải lại" disabled={loading}>
            🔄 Làm mới
          </button>
          <button className="nnn-btn" onClick={handleSyncSeedToDB} title="Nạp nhanh các phần bài mẫu" disabled={loading}>
            ☁️ Nạp mẫu
          </button>
          <button className="nnn-btn nnn-btn-primary" onClick={handleOpenCreate}>
            ＋ Thêm phần bài mới
          </button>
        </div>
      </div>

      {/* ── Thống kê ── */}
      <div className="nnn-admin-stats-bar" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
        <div className="nnn-mini-stat">
          <div className="nnn-mini-stat-icon" style={{ background: 'rgba(59,130,246,0.12)', color: '#2563eb' }}>📑</div>
          <div>
            <div className="nnn-mini-stat-val">{totalCount}</div>
            <div className="nnn-mini-stat-lbl">Tổng phần bài</div>
          </div>
        </div>

        <div className="nnn-mini-stat">
          <div className="nnn-mini-stat-icon" style={{ background: 'rgba(16,185,129,0.12)', color: '#059669' }}>📚</div>
          <div>
            <div className="nnn-mini-stat-val">{totalLessonsCovered}</div>
            <div className="nnn-mini-stat-lbl">Bài học có phần bài</div>
          </div>
        </div>

        <div className="nnn-mini-stat">
          <div className="nnn-mini-stat-icon" style={{ background: 'rgba(139,92,246,0.12)', color: '#7c3aed' }}>🔢</div>
          <div>
            <div className="nnn-mini-stat-val">
              {totalLessonsCovered > 0 ? (totalCount / totalLessonsCovered).toFixed(1) : 0}
            </div>
            <div className="nnn-mini-stat-lbl">Phần bài trung bình / Bài</div>
          </div>
        </div>
      </div>

      {/* ── Bộ lọc & Tìm kiếm ── */}
      <div className="nnn-admin-controls">
        <div className="nnn-search-box">
          <span className="nnn-search-icon">🔍</span>
          <input
            type="text"
            placeholder="Tìm theo tên phần bài, tên tiếng Anh, nội dung..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        <div className="nnn-control-group">
          <select
            className="nnn-select-filter"
            value={selectedBaiHocId}
            onChange={e => setSelectedBaiHocId(e.target.value === 'all' ? 'all' : Number(e.target.value))}
          >
            <option value="all">Tất cả bài học</option>
            {lessons.map(l => (
              <option key={l.id} value={l.id}>
                [{l.ma_bai}] {l.ten_bai_vn} ({l.cap_do})
              </option>
            ))}
          </select>
          <span className="nnn-count-badge">{filtered.length} phần bài</span>
        </div>
      </div>

      {/* ── Bảng danh sách phần bài ── */}
      <div className="nnn-q-table-card">
        <div className="nnn-table-wrap">
          <table className="nnn-q-table">
            <thead>
              <tr>
                <th style={{ width: '60px' }}>ID</th>
                <th style={{ width: '130px' }}>Bài học</th>
                <th style={{ width: '90px', textAlign: 'center' }}>Số phần</th>
                <th style={{ minWidth: '220px' }}>Tên phần bài học</th>
                <th style={{ minWidth: '320px' }}>Nội dung chi tiết</th>
                <th style={{ width: '140px', textAlign: 'center' }}>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {pageData.map(item => (
                <tr key={item.id}>
                  <td>
                    <code style={{ fontSize: '12px', color: '#64748b' }}>#{item.id}</code>
                  </td>
                  <td>
                    <div>
                      <code style={{ fontWeight: 800, color: 'var(--accent)', fontSize: '12px' }}>
                        {item.ma_bai || `ID #${item.bai_hoc_id}`}
                      </code>
                    </div>
                    {item.ten_bai_vn && (
                      <div style={{ fontSize: '11.5px', color: '#64748b', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '140px' }} title={item.ten_bai_vn}>
                        {item.ten_bai_vn}
                      </div>
                    )}
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <span className="nnn-level-badge" style={{ background: 'rgba(94,184,212,0.15)', color: '#0284c7' }}>
                      Phần {item.so_phan}
                    </span>
                  </td>
                  <td>
                    <div style={{ fontWeight: 700, color: 'var(--text-primary)', marginBottom: '3px' }}>
                      {item.ten_phan_vn}
                    </div>
                    {item.ten_phan_en && (
                      <div style={{ fontSize: '12px', color: '#64748b', fontStyle: 'italic' }}>
                        {item.ten_phan_en}
                      </div>
                    )}
                  </td>
                  <td>
                    <div
                      style={{
                        minWidth: '360px',
                        minHeight: '225px',
                        padding: '12px 14px',
                        background: '#f8fafc',
                        border: '1px solid #cbd5e1',
                        borderRadius: '10px',
                        fontSize: '13.5px',
                        color: 'var(--text-primary)',
                        lineHeight: 1.65,
                        whiteSpace: 'pre-wrap',
                        wordBreak: 'break-word',
                      }}
                    >
                      {item.noi_dung || <span style={{ color: '#94a3b8', fontStyle: 'italic' }}>(Chưa có nội dung)</span>}
                    </div>
                  </td>
                  <td>
                    <div className="nnn-action-btn-group" style={{ justifyContent: 'center' }}>
                      <button
                        className="nnn-btn-icon"
                        title="Xem chi tiết nội dung"
                        onClick={() => {
                          setSelectedItem(item)
                          setDetailModalOpen(true)
                        }}
                      >
                        👁️
                      </button>
                      <button
                        className="nnn-btn-icon"
                        title="Chỉnh sửa phần bài"
                        onClick={() => handleOpenEdit(item)}
                      >
                        ✏️
                      </button>
                      <button
                        className="nnn-btn-icon delete"
                        title="Xóa phần bài"
                        onClick={() => {
                          setSelectedItem(item)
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
                  <td colSpan={6} style={{ textAlign: 'center', padding: '36px', color: 'var(--text-muted)' }}>
                    🔍 Không tìm thấy phần bài nào phù hợp.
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
          unitLabel="phần bài"
          onPageChange={setPage}
        />
      </div>

      {/* ── MODAL: CHI TIẾT PHẦN BÀI ── */}
      {detailModalOpen && selectedItem && (
        <div className="nnn-modal-overlay" onClick={() => setDetailModalOpen(false)}>
          <div className="nnn-modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 620 }}>
            <div className="nnn-modal-header">
              <h3>🔍 Chi tiết: {selectedItem.ten_phan_vn}</h3>
              <button className="nnn-modal-close" onClick={() => setDetailModalOpen(false)}>✕</button>
            </div>
            <div className="nnn-modal-body">
              <div className="nnn-detail-grid">
                <div className="nnn-detail-lbl">Thuộc bài học:</div>
                <div className="nnn-detail-val">
                  <code>{selectedItem.ma_bai || `ID #${selectedItem.bai_hoc_id}`}</code>
                  {selectedItem.ten_bai_vn && <span style={{ marginLeft: 8 }}>- {selectedItem.ten_bai_vn}</span>}
                </div>

                <div className="nnn-detail-lbl">Thứ tự phần:</div>
                <div className="nnn-detail-val">
                  <strong>Phần số {selectedItem.so_phan}</strong>
                </div>

                <div className="nnn-detail-lbl">Tên tiếng Việt:</div>
                <div className="nnn-detail-val">
                  <strong>{selectedItem.ten_phan_vn}</strong>
                </div>

                <div className="nnn-detail-lbl">Tên tiếng Anh:</div>
                <div className="nnn-detail-val">{selectedItem.ten_phan_en || '(Không có)'}</div>

                <div className="nnn-detail-lbl">Nội dung chi tiết:</div>
                <div className="nnn-detail-val" style={{ background: '#f8fafc', padding: '12px', borderRadius: 8, whiteSpace: 'pre-wrap', lineHeight: 1.6 }}>
                  {selectedItem.noi_dung || '(Chưa có nội dung chi tiết)'}
                </div>
              </div>
            </div>
            <div className="nnn-modal-footer">
              <button className="nnn-btn" onClick={() => setDetailModalOpen(false)}>Đóng</button>
              <button
                className="nnn-btn nnn-btn-primary"
                onClick={() => {
                  setDetailModalOpen(false)
                  handleOpenEdit(selectedItem)
                }}
              >
                ✏️ Chỉnh sửa phần bài này
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── MODAL: THÊM / SỬA PHẦN BÀI ── */}
      {(createModalOpen || editModalOpen) && (
        <div
          className="nnn-modal-overlay"
          onClick={() => {
            setCreateModalOpen(false)
            setEditModalOpen(false)
          }}
        >
          <div className="nnn-modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 640 }}>
            <div className="nnn-modal-header">
              <h3>{createModalOpen ? '＋ Thêm phần bài học mới' : `✏️ Chỉnh sửa phần bài #${selectedItem?.id}`}</h3>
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
              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 12 }}>
                <div className="nnn-form-row">
                  <label>Thuộc bài học / chủ đề *</label>
                  <select
                    className="nnn-input nnn-input-wide"
                    value={formData.bai_hoc_id}
                    disabled={editModalOpen}
                    onChange={e => setFormData(p => ({ ...p, bai_hoc_id: Number(e.target.value) }))}
                  >
                    {lessons.map(l => (
                      <option key={l.id} value={l.id}>
                        [{l.ma_bai}] {l.ten_bai_vn}
                      </option>
                    ))}
                    {lessons.length === 0 && (
                      <option value={formData.bai_hoc_id}>Bài học #{formData.bai_hoc_id}</option>
                    )}
                  </select>
                </div>

                <div className="nnn-form-row">
                  <label>Thứ tự số phần *</label>
                  <input
                    type="number"
                    min="1"
                    className="nnn-input nnn-input-wide"
                    value={formData.so_phan}
                    onChange={e => setFormData(p => ({ ...p, so_phan: Number(e.target.value) || 1 }))}
                  />
                </div>
              </div>

              <div className="nnn-form-row">
                <label>Tên phần bài học (Tiếng Việt) *</label>
                <input
                  className="nnn-input nnn-input-wide"
                  placeholder="vd: Phần 1: Khởi động và nhận biết nguyên âm"
                  value={formData.ten_phan_vn}
                  onChange={e => setFormData(p => ({ ...p, ten_phan_vn: e.target.value }))}
                />
              </div>

              <div className="nnn-form-row">
                <label>Tên phần bài học (Tiếng Anh)</label>
                <input
                  className="nnn-input nnn-input-wide"
                  placeholder="vd: Part 1: Warm-up & Vowel Recognition"
                  value={formData.ten_phan_en}
                  onChange={e => setFormData(p => ({ ...p, ten_phan_en: e.target.value }))}
                />
              </div>

              <div className="nnn-form-row">
                <label>Nội dung chi tiết (noi_dung - longtext, tối thiểu 10 dòng)</label>
                <textarea
                  className="nnn-input nnn-input-wide"
                  rows={12}
                  style={{ minHeight: 250, lineHeight: 1.65, whiteSpace: 'pre-wrap' }}
                  placeholder="Nhập nội dung giảng dạy, hướng dẫn bài học, tóm tắt lý thuyết..."
                  value={formData.noi_dung}
                  onChange={e => setFormData(p => ({ ...p, noi_dung: e.target.value }))}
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
                {createModalOpen ? 'Thêm phần bài' : 'Lưu thay đổi'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── MODAL: XÓA PHẦN BÀI ── */}
      {deleteModalOpen && selectedItem && (
        <div className="nnn-modal-overlay" onClick={() => setDeleteModalOpen(false)}>
          <div className="nnn-modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 420 }}>
            <div className="nnn-modal-header">
              <h3 style={{ color: '#ef4444' }}>⚠️ Xác nhận xóa phần bài</h3>
              <button className="nnn-modal-close" onClick={() => setDeleteModalOpen(false)}>✕</button>
            </div>
            <div className="nnn-modal-body">
              <p>Bạn có chắc chắn muốn xóa <strong>{selectedItem.ten_phan_vn}</strong> không?</p>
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

