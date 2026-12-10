// ============================================================================
// danh-sach-chu-de-p3.tsx – Quản lý danh sách chủ đề Phần 3 (Bài học theo chủ đề)
// Dành cho: Phân vùng Người nước ngoài (Đồng bộ song song với MySQL qua API bai_hoc_nn)
// ============================================================================
import React, { useState, useEffect } from 'react'
import { API_ENDPOINTS } from '../../config/apiConfig'
import './nguoi_nuoc_ngoai_admin.css'
import PaginationBar, { sortDescByKey } from '../../components/PaginationBar'

export interface ChuDeNNN {
  id: number
  // Các trường chuẩn Database MySQL (bai_hoc_nn)
  loai_phan?: 'phat_am' | 'chu_de'
  ma_bai?: string
  bo_bai?: number
  so_bai?: number
  ten_bai_vn?: string
  ten_bai_en?: string
  mo_ta_vn?: string | null
  mo_ta_en?: string | null
  cap_do: 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2'
  thu_tu?: number
  trang_thai: 'active' | 'inactive' | number
  roadmap_x?: number
  roadmap_y?: number

  // Các trường hiển thị song song / alias trên giao diện Admin
  ma_chu_de: string
  ten_chu_de: string
  ten_tieng_anh: string
  so_tu_vung: number
  so_mau_cau: number
  so_bai_tap: number
  tinh_huong: string
  mo_ta: string
  bai_tap_route?: string
}

export function mapRowToChuDe(row: any): ChuDeNNN {
  const isStatusActive =
    row.trang_thai === 1 ||
    row.trang_thai === '1' ||
    row.trang_thai === true ||
    row.trang_thai === 'active'

  return {
    id: Number(row.id) || Date.now(),
    loai_phan: row.loai_phan || 'chu_de',
    ma_bai: row.ma_bai || row.ma_chu_de || '',
    bo_bai: Number(row.bo_bai) || 1,
    so_bai: Number(row.so_bai) || 1,
    ten_bai_vn: row.ten_bai_vn || row.ten_chu_de || '',
    ten_bai_en: row.ten_bai_en || row.ten_tieng_anh || '',
    mo_ta_vn: row.mo_ta_vn || row.tinh_huong || '',
    mo_ta_en: row.mo_ta_en || row.mo_ta || '',
    cap_do: (row.cap_do as any) || 'A1',
    thu_tu: Number(row.thu_tu) || 1,
    roadmap_x: row.roadmap_x !== undefined ? Number(row.roadmap_x) : 50,
    roadmap_y: row.roadmap_y !== undefined ? Number(row.roadmap_y) : 50,

    // Song song với UI:
    ma_chu_de: row.ma_bai || row.ma_chu_de || `CD${row.id}`,
    ten_chu_de: row.ten_bai_vn || row.ten_chu_de || '',
    ten_tieng_anh: row.ten_bai_en || row.ten_tieng_anh || '',
    so_tu_vung: Number(row.so_tu_vung) || 25,
    so_mau_cau: Number(row.so_mau_cau) || 12,
    so_bai_tap: Number(row.so_bai_tap) || 15,
    tinh_huong: row.mo_ta_vn || row.tinh_huong || '',
    mo_ta: row.mo_ta_en || row.mo_ta || '',
    trang_thai: isStatusActive ? 'active' : 'inactive',
    bai_tap_route:
      row.bai_tap_route ||
      (row.ma_bai === 'CD001' || row.ma_chu_de === 'CD001'
        ? 'nnn-p3b5-full'
        : undefined),
  }
}

const INITIAL_CHU_DE_P3: ChuDeNNN[] = [
  {
    id: 1,
    ma_chu_de: 'CD01',
    ten_chu_de: 'Chủ đề 1: Chào hỏi và Làm quen',
    ten_tieng_anh: 'Greetings & Introductions',
    cap_do: 'A1',
    so_tu_vung: 24,
    so_mau_cau: 12,
    so_bai_tap: 15,
    tinh_huong: 'Gặp gỡ bạn mới, giới thiệu tên, tuổi, quốc tịch và nghề nghiệp cơ bản.',
    mo_ta: 'Học cách chào hỏi lịch sự theo lứa tuổi và vai vế trong văn hóa Việt Nam (Anh, Chị, Em, Bác...).',
    trang_thai: 'active',
  },
  {
    id: 2,
    ma_chu_de: 'CD02',
    ten_chu_de: 'Chủ đề 2: Gia đình và Người thân',
    ten_tieng_anh: 'Family & Relatives',
    cap_do: 'A1',
    so_tu_vung: 28,
    so_mau_cau: 10,
    so_bai_tap: 14,
    tinh_huong: 'Giới thiệu về các thành viên trong gia đình, các mối quan hệ họ hàng.',
    mo_ta: 'Hệ thống danh xưng đại từ nhân xưng phức tạp nhưng đặc trưng của gia đình Việt Nam.',
    trang_thai: 'active',
  },
  {
    id: 3,
    ma_chu_de: 'CD03',
    ten_chu_de: 'Chủ đề 3: Thời gian, Ngày tháng và Lịch trình',
    ten_tieng_anh: 'Time, Dates & Daily Routine',
    cap_do: 'A1',
    so_tu_vung: 32,
    so_mau_cau: 14,
    so_bai_tap: 18,
    tinh_huong: 'Hỏi giờ, đặt lịch hẹn, nói về thời gian biểu sinh hoạt hàng ngày.',
    mo_ta: 'Quy tắc nói giờ (hơn, kém), các ngày trong tuần, tháng và cách hẹn thời gian chính xác.',
    trang_thai: 'active',
  },
  {
    id: 4,
    ma_chu_de: 'CD04',
    ten_chu_de: 'Chủ đề 4: Mua sắm và Giá cả',
    ten_tieng_anh: 'Shopping & Bargaining',
    cap_do: 'A1',
    so_tu_vung: 35,
    so_mau_cau: 15,
    so_bai_tap: 20,
    tinh_huong: 'Đi chợ truyền thống, siêu thị, hỏi giá tiền và mặc cả lịch sự.',
    mo_ta: 'Đơn vị tiền tệ Việt Nam Đồng (VND), từ vựng đồ vật, quần áo, kích cỡ và màu sắc.',
    trang_thai: 'active',
  },
  {
    id: 5,
    ma_chu_de: 'CD001',
    ten_chu_de: 'Bài tập tổng hợp theo chủ đề',
    ten_tieng_anh: 'Comprehensive Thematic Review ',
    cap_do: 'A2',
    so_tu_vung: 60,
    so_mau_cau: 25,
    so_bai_tap: 50,
    tinh_huong: 'Đánh giá năng lực sử dụng tiếng Việt trong các tình huống giao tiếp đời sống thực tế.',
    mo_ta: 'Bộ đề 50 câu kiểm tra trắc nghiệm, điền từ, ngữ pháp, hội thoại và nghe hiểu nâng cao.',
    trang_thai: 'active',
    bai_tap_route: 'nnn-p3b5-full',
  },
  {
    id: 6,
    ma_chu_de: 'CD05',
    ten_chu_de: 'Chủ đề 5: Ẩm thực và Nhà hàng Việt Nam',
    ten_tieng_anh: 'Vietnamese Cuisine & Dining Out',
    cap_do: 'A2',
    so_tu_vung: 40,
    so_mau_cau: 16,
    so_bai_tap: 22,
    tinh_huong: 'Gọi món tại quán ăn/nhà hàng, diễn đạt khẩu vị (cay, ngọt, mặn, chua, không hành).',
    mo_ta: 'Các món ăn truyền thống nổi tiếng (Phở, Bún chả, Bánh mì, Cà phê trứng) và văn hóa ẩm thực.',
    trang_thai: 'active',
  },
  {
    id: 7,
    ma_chu_de: 'CD06',
    ten_chu_de: 'Chủ đề 6: Giao thông và Chỉ đường',
    ten_tieng_anh: 'Transportation & Asking Directions',
    cap_do: 'A2',
    so_tu_vung: 30,
    so_mau_cau: 14,
    so_bai_tap: 16,
    tinh_huong: 'Bắt taxi, xe ôm, đi xe buýt, hỏi đường và chỉ phương hướng (rẽ trái, rẽ phải, đi thẳng).',
    mo_ta: 'Từ vựng phương tiện di chuyển và các địa điểm công cộng phổ biến ở thành phố.',
    trang_thai: 'active',
  },
  {
    id: 8,
    ma_chu_de: 'CD07',
    ten_chu_de: 'Chủ đề 7: Khách sạn, Du lịch và Thời tiết',
    ten_tieng_anh: 'Travel, Hotel & Weather',
    cap_do: 'A2',
    so_tu_vung: 36,
    so_mau_cau: 15,
    so_bai_tap: 18,
    tinh_huong: 'Đặt phòng khách sạn, check-in, hỏi thông tin các điểm tham quan du lịch tại Việt Nam.',
    mo_ta: 'Kỹ năng giao tiếp du lịch, nói về điều kiện thời tiết 4 mùa của miền Bắc và 2 mùa miền Nam.',
    trang_thai: 'active',
  },
]

interface DanhSachChuDeP3Props {
  onSelectTopic?: (routeId: string) => void
}

export default function DanhSachChuDeP3({ onSelectTopic }: DanhSachChuDeP3Props) {
  const [topics, setTopics] = useState<ChuDeNNN[]>(INITIAL_CHU_DE_P3)
  const [loading, setLoading] = useState(false)
  const [dbSyncStatus, setDbSyncStatus] = useState<'idle' | 'syncing' | 'connected' | 'offline'>('idle')
  const [search, setSearch] = useState('')
  const [levelFilter, setLevelFilter] = useState<'all' | 'A1' | 'A2' | 'B1'>('all')

  // Modals
  const [createModalOpen, setCreateModalOpen] = useState(false)
  const [editModalOpen, setEditModalOpen] = useState(false)
  const [detailModalOpen, setDetailModalOpen] = useState(false)
  const [deleteModalOpen, setDeleteModalOpen] = useState(false)
  const [selectedTopic, setSelectedTopic] = useState<ChuDeNNN | null>(null)

  // Form State
  const [form, setForm] = useState<Omit<ChuDeNNN, 'id'>>({
    ma_chu_de: '',
    ten_chu_de: '',
    ten_tieng_anh: '',
    cap_do: 'A1',
    so_tu_vung: 20,
    so_mau_cau: 10,
    so_bai_tap: 15,
    tinh_huong: '',
    mo_ta: '',
    trang_thai: 'active',
  })

  // ── 1. TẢI DỮ LIỆU TỪ MYSQL (GET /api/bai-hoc-nn?loai_phan=chu_de) ──
  const fetchTopicsFromDB = async () => {
    setLoading(true)
    setDbSyncStatus('syncing')
    try {
      const res = await fetch(`${API_ENDPOINTS.BAI_HOC_NN}?loai_phan=chu_de`)
      if (!res.ok) throw new Error('Không thể tải dữ liệu từ máy chủ')
      const data = await res.json()
      if (Array.isArray(data) && data.length > 0) {
        setTopics(data.map(mapRowToChuDe))
        setDbSyncStatus('connected')
      } else {
        // Nếu MySQL chưa có dữ liệu, giữ fallback
        setDbSyncStatus('connected')
      }
    } catch {
      setDbSyncStatus('offline')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchTopicsFromDB()
  }, [])

  // ── ĐỒNG BỘ GỐC LÊN MYSQL (NẾU DB TRỐNG HOẶC MUỐN ĐỒNG BỘ TOÀN BỘ) ──
  const handleSyncSeedToDB = async () => {
    setDbSyncStatus('syncing')
    try {
      for (const t of INITIAL_CHU_DE_P3) {
        await fetch(API_ENDPOINTS.BAI_HOC_NN, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            loai_phan: 'chu_de',
            ma_bai: t.ma_chu_de,
            ten_bai_vn: t.ten_chu_de,
            ten_bai_en: t.ten_tieng_anh,
            mo_ta_vn: t.tinh_huong,
            mo_ta_en: t.mo_ta,
            cap_do: t.cap_do,
            thu_tu: t.id,
            trang_thai: t.trang_thai === 'active' ? 1 : 0,
          }),
        })
      }
      await fetchTopicsFromDB()
      alert('Đồng bộ danh sách chủ đề thành công!')
    } catch {
      alert('Lỗi đồng bộ dữ liệu. Vui lòng thử lại sau!')
    }
  }

  const [page, setPage] = useState(1)
  const pageSize = 5

  useEffect(() => {
    setPage(1)
  }, [search, levelFilter])

  const filtered = sortDescByKey(
    topics.filter(t => {
      const matchSearch =
        t.ten_chu_de.toLowerCase().includes(search.toLowerCase()) ||
        t.ten_tieng_anh.toLowerCase().includes(search.toLowerCase()) ||
        t.ma_chu_de.toLowerCase().includes(search.toLowerCase()) ||
        t.tinh_huong.toLowerCase().includes(search.toLowerCase())
      const matchLevel = levelFilter === 'all' || t.cap_do === levelFilter
      return matchSearch && matchLevel
    }),
    'id'
  )

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const safePage = Math.min(Math.max(1, page), totalPages)
  const pageData = filtered.slice((safePage - 1) * pageSize, safePage * pageSize)

  // Thống kê
  const totalCount = topics.length
  const activeCount = topics.filter(t => t.trang_thai === 'active' || t.trang_thai === 1).length
  const a1Count = topics.filter(t => t.cap_do === 'A1').length
  const a2Count = topics.filter(t => t.cap_do === 'A2').length
  const totalVocab = topics.reduce((s, t) => s + (t.so_tu_vung || 0), 0)

  // ── 2. TOGGLE TRẠNG THÁI (PUT /api/bai-hoc-nn/:id) ──
  const toggleStatus = async (id: number) => {
    const target = topics.find(t => t.id === id)
    if (!target) return
    const isNowActive = target.trang_thai === 'active' || target.trang_thai === 1
    const nextStatusNum = isNowActive ? 0 : 1
    const nextStatusText = isNowActive ? 'inactive' : 'active'

    // Cập nhật UI ngay lập tức
    setTopics(prev =>
      prev.map(t => (t.id === id ? { ...t, trang_thai: nextStatusText } : t))
    )

    // Đồng bộ lên MySQL
    try {
      await fetch(`${API_ENDPOINTS.BAI_HOC_NN}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ trang_thai: nextStatusNum }),
      })
    } catch (err) {
      console.warn('Lỗi đồng bộ trạng thái lên MySQL:', err)
    }
  }

  // ── 3. THÊM MỚI CHỦ ĐỀ (POST /api/bai-hoc-nn) ──
  const handleOpenCreate = () => {
    const nextNum = topics.length + 1
    const nextCode = nextNum < 10 ? `CD0${nextNum}` : `CD${nextNum}`
    setForm({
      ma_chu_de: nextCode,
      ten_chu_de: `Chủ đề ${nextNum}: `,
      ten_tieng_anh: '',
      cap_do: 'A1',
      so_tu_vung: 25,
      so_mau_cau: 12,
      so_bai_tap: 15,
      tinh_huong: '',
      mo_ta: '',
      trang_thai: 'active',
    })
    setCreateModalOpen(true)
  }

  const handleSaveCreate = async () => {
    if (!form.ten_chu_de.trim()) {
      alert('Vui lòng nhập tên chủ đề!')
      return
    }

    try {
      const res = await fetch(API_ENDPOINTS.BAI_HOC_NN, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          loai_phan: 'chu_de',
          ma_bai: form.ma_chu_de,
          ten_bai_vn: form.ten_chu_de,
          ten_bai_en: form.ten_tieng_anh,
          mo_ta_vn: form.tinh_huong,
          mo_ta_en: form.mo_ta,
          cap_do: form.cap_do,
          thu_tu: topics.length + 1,
          trang_thai: form.trang_thai === 'active' ? 1 : 0,
        }),
      })
      const result = await res.json()
      const newId = result.id || Date.now()

      const newTopic: ChuDeNNN = {
        ...form,
        id: newId,
        loai_phan: 'chu_de',
        ma_bai: form.ma_chu_de,
        ten_bai_vn: form.ten_chu_de,
        ten_bai_en: form.ten_tieng_anh,
        mo_ta_vn: form.tinh_huong,
        mo_ta_en: form.mo_ta,
      }
      setTopics(prev => [...prev, newTopic])
      setCreateModalOpen(false)
    } catch {
      // Fallback lưu local nếu server bận
      const newTopic: ChuDeNNN = { ...form, id: Date.now() }
      setTopics(prev => [...prev, newTopic])
      setCreateModalOpen(false)
    }
  }

  // ── 4. CHỈNH SỬA CHỦ ĐỀ (PUT /api/bai-hoc-nn/:id) ──
  const handleOpenEdit = (topic: ChuDeNNN) => {
    setSelectedTopic(topic)
    setForm({
      ma_chu_de: topic.ma_chu_de,
      ten_chu_de: topic.ten_chu_de,
      ten_tieng_anh: topic.ten_tieng_anh,
      cap_do: topic.cap_do,
      so_tu_vung: topic.so_tu_vung,
      so_mau_cau: topic.so_mau_cau,
      so_bai_tap: topic.so_bai_tap,
      tinh_huong: topic.tinh_huong,
      mo_ta: topic.mo_ta,
      trang_thai: topic.trang_thai === 1 ? 'active' : topic.trang_thai === 0 ? 'inactive' : topic.trang_thai,
    })
    setEditModalOpen(true)
  }

  const handleSaveEdit = async () => {
    if (!selectedTopic) return

    try {
      await fetch(`${API_ENDPOINTS.BAI_HOC_NN}/${selectedTopic.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          loai_phan: 'chu_de',
          ma_bai: form.ma_chu_de,
          ten_bai_vn: form.ten_chu_de,
          ten_bai_en: form.ten_tieng_anh,
          mo_ta_vn: form.tinh_huong,
          mo_ta_en: form.mo_ta,
          cap_do: form.cap_do,
          trang_thai: form.trang_thai === 'active' ? 1 : 0,
        }),
      })
    } catch (err) {
      console.warn('Lỗi cập nhật MySQL:', err)
    }

    setTopics(prev =>
      prev.map(t =>
        t.id === selectedTopic.id
          ? {
              ...t,
              ...form,
              ma_bai: form.ma_chu_de,
              ten_bai_vn: form.ten_chu_de,
              ten_bai_en: form.ten_tieng_anh,
              mo_ta_vn: form.tinh_huong,
              mo_ta_en: form.mo_ta,
            }
          : t
      )
    )
    setEditModalOpen(false)
  }

  // ── 5. XÓA CHỦ ĐỀ (DELETE /api/bai-hoc-nn/:id) ──
  const handleConfirmDelete = async () => {
    if (!selectedTopic) return

    try {
      await fetch(`${API_ENDPOINTS.BAI_HOC_NN}/${selectedTopic.id}`, {
        method: 'DELETE',
      })
    } catch (err) {
      console.warn('Lỗi xóa MySQL:', err)
    }

    setTopics(prev => prev.filter(t => t.id !== selectedTopic.id))
    setDeleteModalOpen(false)
  }

  return (
    <div className="nnn-admin-container">
      {/* ── Topbar ── */}
      <div className="nnn-admin-topbar">
        <div className="nnn-topbar-left">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <h2 className="nnn-admin-main-title">
              🎯 Phần 3: Bài học theo chủ đề – Danh sách chủ đề
            </h2>
            {dbSyncStatus === 'connected' ? (
              <span className="nnn-badge-sync" style={{ background: 'rgba(16,185,129,0.15)', color: '#059669', padding: '4px 8px', borderRadius: 6, fontSize: 11, fontWeight: 700 }}>
                🟢 Đã kết nối
              </span>
            ) : dbSyncStatus === 'syncing' ? (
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
            Quản trị các chủ đề giao tiếp thực tế cho người nước ngoài
          </p>
        </div>
        <div className="nnn-topbar-actions" style={{ display: 'flex', gap: 8 }}>
          <button className="nnn-btn" onClick={fetchTopicsFromDB} title="Tải lại" disabled={loading}>
            🔄 Làm mới
          </button>
          <button className="nnn-btn" onClick={handleSyncSeedToDB} title="Khởi tạo hoặc đồng bộ toàn bộ chủ đề">
            ☁️ Đồng bộ
          </button>
          <button className="nnn-btn nnn-btn-primary" onClick={handleOpenCreate}>
            ＋ Thêm chủ đề mới
          </button>
        </div>
      </div>

      {/* ── Thống kê ── */}
      <div className="nnn-admin-stats-bar" style={{ gridTemplateColumns: 'repeat(5, 1fr)' }}>
        <div className="nnn-mini-stat">
          <div className="nnn-mini-stat-icon" style={{ background: 'rgba(59,130,246,0.12)', color: '#2563eb' }}>📑</div>
          <div>
            <div className="nnn-mini-stat-val">{totalCount}</div>
            <div className="nnn-mini-stat-lbl">Tổng chủ đề</div>
          </div>
        </div>
        <div className="nnn-mini-stat">
          <div className="nnn-mini-stat-icon" style={{ background: 'rgba(16,185,129,0.12)', color: '#059669' }}>✅</div>
          <div>
            <div className="nnn-mini-stat-val">{activeCount}</div>
            <div className="nnn-mini-stat-lbl">Đang áp dụng</div>
          </div>
        </div>
        <div className="nnn-mini-stat">
          <div className="nnn-mini-stat-icon" style={{ background: 'rgba(139,92,246,0.12)', color: '#7c3aed' }}>🅰️</div>
          <div>
            <div className="nnn-mini-stat-val">{a1Count}</div>
            <div className="nnn-mini-stat-lbl">Chủ đề A1</div>
          </div>
        </div>
        <div className="nnn-mini-stat">
          <div className="nnn-mini-stat-icon" style={{ background: 'rgba(245,158,11,0.12)', color: '#d97706' }}>🅱️</div>
          <div>
            <div className="nnn-mini-stat-val">{a2Count}</div>
            <div className="nnn-mini-stat-lbl">Chủ đề A2</div>
          </div>
        </div>
        <div className="nnn-mini-stat">
          <div className="nnn-mini-stat-icon" style={{ background: 'rgba(236,72,153,0.12)', color: '#db2777' }}>🔤</div>
          <div>
            <div className="nnn-mini-stat-val">{totalVocab}</div>
            <div className="nnn-mini-stat-lbl">Tổng từ vựng</div>
          </div>
        </div>
      </div>

      {/* ── Bộ lọc & Tìm kiếm ── */}
      <div className="nnn-admin-controls">
        <div className="nnn-search-box">
          <span className="nnn-search-icon">🔍</span>
          <input
            type="text"
            placeholder="Tìm theo tên chủ đề, tên tiếng Anh, tình huống giao tiếp..."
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
            <option value="A1">Cấp độ A1 (Căn bản)</option>
            <option value="A2">Cấp độ A2 (Giao tiếp tốt)</option>
          </select>
          <span className="nnn-count-badge">{filtered.length} chủ đề</span>
        </div>
      </div>

      {/* ── Bảng danh sách chủ đề ── */}
      <div className="nnn-q-table-card">
        <div className="nnn-table-wrap">
          <table className="nnn-q-table">
            <thead>
              <tr>
                <th style={{ width: '70px' }}>Mã CĐ</th>
                <th style={{ minWidth: '240px' }}>Tên chủ đề</th>
                <th style={{ minWidth: '240px' }}>Tình huống giao tiếp</th>
                <th style={{ width: '80px', textAlign: 'center' }}>Cấp độ</th>
                <th style={{ width: '100px', textAlign: 'center' }}>Từ vựng</th>
                <th style={{ width: '100px', textAlign: 'center' }}>Mẫu câu</th>
                <th style={{ width: '130px', textAlign: 'center' }}>Trạng thái</th>
                <th style={{ width: '180px', textAlign: 'center' }}>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {pageData.map(t => (
                <tr key={t.id} style={{ opacity: t.trang_thai === 'inactive' ? 0.6 : 1 }}>
                  <td>
                    <code style={{ fontWeight: 800, color: 'var(--accent)', fontSize: '12px' }}>
                      {t.ma_chu_de}
                    </code>
                  </td>
                  <td>
                    <div style={{ fontWeight: 700, color: 'var(--text-primary)', marginBottom: '3px' }}>
                      {t.ten_chu_de}
                    </div>
                    <div style={{ fontSize: '12px', color: '#64748b', fontStyle: 'italic' }}>
                      {t.ten_tieng_anh}
                    </div>
                  </td>
                  <td>
                    <div style={{ fontSize: '12.5px', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                      {t.tinh_huong}
                    </div>
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <span className={`nnn-level-badge ${t.cap_do === 'A2' ? 'nnn-level-a2' : ''}`}>
                      {t.cap_do}
                    </span>
                  </td>
                  <td style={{ textAlign: 'center', fontSize: '13px' }}>
                    <strong>{t.so_tu_vung}</strong> từ
                  </td>
                  <td style={{ textAlign: 'center', fontSize: '13px', color: 'var(--text-secondary)' }}>
                    {t.so_mau_cau} câu
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                      <label className="nnn-toggle-switch" title={t.trang_thai === 'active' || Number(t.trang_thai) === 1 ? 'Mở' : 'Đóng'}>
                        <input
                          type="checkbox"
                          checked={t.trang_thai === 'active' || Number(t.trang_thai) === 1}
                          onChange={() => toggleStatus(t.id)}
                        />
                        <span className="nnn-slider"></span>
                      </label>
                      <span className={`status-badge ${t.trang_thai === 'active' || Number(t.trang_thai) === 1 ? 'status-active' : 'status-inactive'}`}>
                        {t.trang_thai === 'active' || Number(t.trang_thai) === 1 ? 'Mở' : 'Đóng'}
                      </span>
                    </div>
                  </td>
                  <td>
                    <div className="nnn-action-btn-group" style={{ justifyContent: 'center' }}>
                      {t.bai_tap_route && onSelectTopic ? (
                        <button
                          className="nnn-btn nnn-btn-sm nnn-btn-primary"
                          style={{ padding: '3px 8px', fontSize: '11px', whiteSpace: 'nowrap' }}
                          title="Vào quản lý ngân hàng bài tập của chủ đề này"
                          onClick={() => onSelectTopic(t.bai_tap_route!)}
                        >
                          📝 Bài tập (50)
                        </button>
                      ) : null}
                      <button
                        className="nnn-btn-icon"
                        title="Xem chi tiết chủ đề"
                        onClick={() => {
                          setSelectedTopic(t)
                          setDetailModalOpen(true)
                        }}
                      >
                        👁️
                      </button>
                      <button
                        className="nnn-btn-icon"
                        title="Chỉnh sửa chủ đề"
                        onClick={() => handleOpenEdit(t)}
                      >
                        ✏️
                      </button>
                      <button
                        className="nnn-btn-icon delete"
                        title="Xóa chủ đề"
                        onClick={() => {
                          setSelectedTopic(t)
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
                    🔍 Không tìm thấy chủ đề nào phù hợp.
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
          unitLabel="chủ đề"
          onPageChange={setPage}
        />
      </div>

      {/* ── MODAL: CHI TIẾT CHỦ ĐỀ ── */}
      {detailModalOpen && selectedTopic && (
        <div className="nnn-modal-overlay" onClick={() => setDetailModalOpen(false)}>
          <div className="nnn-modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 600 }}>
            <div className="nnn-modal-header">
              <h3>🔍 Chi tiết chủ đề: {selectedTopic.ma_chu_de}</h3>
              <button className="nnn-modal-close" onClick={() => setDetailModalOpen(false)}>✕</button>
            </div>
            <div className="nnn-modal-body">
              <div className="nnn-detail-grid">
                <div className="nnn-detail-lbl">Mã chủ đề:</div>
                <div className="nnn-detail-val"><code>{selectedTopic.ma_chu_de}</code></div>

                <div className="nnn-detail-lbl">Tên chủ đề:</div>
                <div className="nnn-detail-val">
                  <strong>{selectedTopic.ten_chu_de}</strong>
                  <div style={{ color: '#64748b', fontSize: '12px' }}>{selectedTopic.ten_tieng_anh}</div>
                </div>

                <div className="nnn-detail-lbl">Cấp độ:</div>
                <div className="nnn-detail-val">
                  <span className={`nnn-level-badge ${selectedTopic.cap_do === 'A2' ? 'nnn-level-a2' : ''}`}>
                    {selectedTopic.cap_do}
                  </span>
                </div>

                <div className="nnn-detail-lbl">Tình huống thực tế:</div>
                <div className="nnn-detail-val">{selectedTopic.tinh_huong}</div>

                <div className="nnn-detail-lbl">Mô tả bài học:</div>
                <div className="nnn-detail-val">{selectedTopic.mo_ta}</div>

                <div className="nnn-detail-lbl">Quy mô nội dung:</div>
                <div className="nnn-detail-val">
                  {selectedTopic.so_tu_vung} từ vựng cốt lõi · {selectedTopic.so_mau_cau} mẫu câu mẫu · {selectedTopic.so_bai_tap} câu bài tập
                </div>

                <div className="nnn-detail-lbl">Trạng thái:</div>
                <div className="nnn-detail-val">
                  <span className={`status-badge ${selectedTopic.trang_thai === 'active' || Number(selectedTopic.trang_thai) === 1 ? 'status-active' : 'status-inactive'}`}>
                    {selectedTopic.trang_thai === 'active' || Number(selectedTopic.trang_thai) === 1 ? 'Mở' : 'Đóng'}
                  </span>
                </div>
              </div>
            </div>
            <div className="nnn-modal-footer">
              <button className="nnn-btn" onClick={() => setDetailModalOpen(false)}>Đóng</button>
              {selectedTopic.bai_tap_route && onSelectTopic && (
                <button
                  className="nnn-btn nnn-btn-primary"
                  onClick={() => {
                    setDetailModalOpen(false)
                    onSelectTopic(selectedTopic.bai_tap_route!)
                  }}
                >
                  📝 Đi đến Quản lý bài tập
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── MODAL: THÊM / SỬA CHỦ ĐỀ ── */}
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
              <h3>{createModalOpen ? '＋ Thêm chủ đề mới' : `✏️ Chỉnh sửa ${selectedTopic?.ma_chu_de}`}</h3>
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
                  <label>Mã chủ đề *</label>
                  <input
                    className="nnn-input nnn-input-wide"
                    value={form.ma_chu_de}
                    onChange={e => setForm(p => ({ ...p, ma_chu_de: e.target.value }))}
                  />
                </div>
                <div className="nnn-form-row">
                  <label>Cấp độ</label>
                  <select
                    className="nnn-input nnn-input-wide"
                    value={form.cap_do}
                    onChange={e => setForm(p => ({ ...p, cap_do: e.target.value as any }))}
                  >
                    <option value="A1">A1 (Căn bản)</option>
                    <option value="A2">A2 (Nâng cao)</option>
                    <option value="B1">B1 (Trung cấp)</option>
                  </select>
                </div>
              </div>

              <div className="nnn-form-row">
                <label>Tên chủ đề tiếng Việt *</label>
                <input
                  className="nnn-input nnn-input-wide"
                  placeholder="vd: Chủ đề 1: Chào hỏi và Làm quen"
                  value={form.ten_chu_de}
                  onChange={e => setForm(p => ({ ...p, ten_chu_de: e.target.value }))}
                />
              </div>

              <div className="nnn-form-row">
                <label>Tên tiếng Anh (Tiêu đề phụ)</label>
                <input
                  className="nnn-input nnn-input-wide"
                  placeholder="vd: Greetings & Introductions"
                  value={form.ten_tieng_anh}
                  onChange={e => setForm(p => ({ ...p, ten_tieng_anh: e.target.value }))}
                />
              </div>

              <div className="nnn-form-row">
                <label>Tình huống giao tiếp thực tế *</label>
                <textarea
                  className="nnn-input nnn-input-wide"
                  rows={2}
                  placeholder="vd: Đi chợ, bắt xe buýt, hỏi đường, gọi món ăn..."
                  value={form.tinh_huong}
                  onChange={e => setForm(p => ({ ...p, tinh_huong: e.target.value }))}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
                <div className="nnn-form-row">
                  <label>Số từ vựng</label>
                  <input
                    type="number"
                    className="nnn-input nnn-input-wide"
                    value={form.so_tu_vung}
                    onChange={e => setForm(p => ({ ...p, so_tu_vung: Number(e.target.value) || 0 }))}
                  />
                </div>
                <div className="nnn-form-row">
                  <label>Số mẫu câu</label>
                  <input
                    type="number"
                    className="nnn-input nnn-input-wide"
                    value={form.so_mau_cau}
                    onChange={e => setForm(p => ({ ...p, so_mau_cau: Number(e.target.value) || 0 }))}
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
                <label>Mô tả chi tiết</label>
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
                {createModalOpen ? 'Thêm chủ đề' : 'Lưu thay đổi'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── MODAL: XÓA CHỦ ĐỀ ── */}
      {deleteModalOpen && selectedTopic && (
        <div className="nnn-modal-overlay" onClick={() => setDeleteModalOpen(false)}>
          <div className="nnn-modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 420 }}>
            <div className="nnn-modal-header">
              <h3 style={{ color: '#ef4444' }}>⚠️ Xác nhận xóa chủ đề</h3>
              <button className="nnn-modal-close" onClick={() => setDeleteModalOpen(false)}>✕</button>
            </div>
            <div className="nnn-modal-body">
              <p>Bạn có chắc chắn muốn xóa <strong>{selectedTopic.ten_chu_de}</strong> không?</p>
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

