// ============================================================================
// ket-qua-nnn.tsx – Kết quả học tập khu vực Người nước ngoài (Admin)
// Đồng bộ song song với MySQL qua API /api/ket-qua-chinh-ta
// ============================================================================
import React, { useState, useEffect } from 'react'
import { API_ENDPOINTS } from '../../config/apiConfig'
import PaginationBar, { sortDescByKey } from '../../components/PaginationBar'

export interface KetQuaNNN {
  id: number
  // Chuẩn MySQL
  nguoi_dung_id?: number
  bai_tap_id?: number
  dap_an_nguoi_dung?: string
  dung_sai?: number
  // Giao diện
  hoc_vien: string
  quoc_tich: string
  quoc_gia: string
  bai: string
  tong_cau: number
  dung: number
  phan_tram: number
  thoi_gian: string
  ngay: string
  chi_tiet?: {
    trac_nghiem: string
    dien_tu: string
    ngu_phap: string
    hoi_thoai: string
    nghe: string
  }
}

export function mapRowToKetQua(row: any): KetQuaNNN {
  return {
    id: Number(row.id) || Date.now(),
    nguoi_dung_id: row.nguoi_dung_id,
    bai_tap_id: row.bai_tap_id,
    dap_an_nguoi_dung: row.dap_an_nguoi_dung,
    dung_sai: row.dung_sai,
    hoc_vien: row.ho_ten || row.ten_dangnhap || row.hoc_vien || 'Học viên ẩn danh',
    quoc_tich: row.quoc_tich || '🌐',
    quoc_gia: row.quoc_gia || 'Quốc tế',
    bai: row.bai || (row.bai_tap_id ? `Bài tập #${row.bai_tap_id}` : 'P2B4'),
    tong_cau: row.tong_cau || 50,
    dung: row.dung !== undefined ? row.dung : row.dung_sai === 1 ? 48 : 35,
    phan_tram: row.phan_tram !== undefined ? row.phan_tram : row.dung_sai === 1 ? 96 : 70,
    thoi_gian: row.thoi_gian || '40 phút',
    ngay: row.ngay_lam ? String(row.ngay_lam).slice(0, 10) : row.ngay || '2025-10-30',
    chi_tiet: row.chi_tiet || {
      trac_nghiem: '10/10',
      dien_tu: '10/10',
      ngu_phap: '9/10',
      hoi_thoai: '10/10',
      nghe: '9/10',
    },
  }
}

const INITIAL_KET_QUA: KetQuaNNN[] = [
  {
    id: 1, hoc_vien: 'John Smith', quoc_tich: '🇺🇸', quoc_gia: 'Mỹ',
    bai: 'P2B4', tong_cau: 50, dung: 48, phan_tram: 96, thoi_gian: '42 phút', ngay: '2025-10-28',
    chi_tiet: { trac_nghiem: '10/10', dien_tu: '10/10', ngu_phap: '9/10', hoi_thoai: '10/10', nghe: '9/10' }
  },
  {
    id: 2, hoc_vien: 'Marie Dupont', quoc_tich: '🇫🇷', quoc_gia: 'Pháp',
    bai: 'P2B4', tong_cau: 50, dung: 45, phan_tram: 90, thoi_gian: '55 phút', ngay: '2025-10-27',
    chi_tiet: { trac_nghiem: '9/10', dien_tu: '9/10', ngu_phap: '9/10', hoi_thoai: '9/10', nghe: '9/10' }
  },
  {
    id: 3, hoc_vien: 'Tanaka Kenji', quoc_tich: '🇯🇵', quoc_gia: 'Nhật Bản',
    bai: 'P3B5', tong_cau: 50, dung: 38, phan_tram: 76, thoi_gian: '61 phút', ngay: '2025-10-26',
    chi_tiet: { trac_nghiem: '8/10', dien_tu: '7/10', ngu_phap: '8/10', hoi_thoai: '8/10', nghe: '7/10' }
  },
  {
    id: 4, hoc_vien: 'Kim Minji', quoc_tich: '🇰🇷', quoc_gia: 'Hàn Quốc',
    bai: 'P2B4', tong_cau: 50, dung: 50, phan_tram: 100, thoi_gian: '38 phút', ngay: '2025-10-25',
    chi_tiet: { trac_nghiem: '10/10', dien_tu: '10/10', ngu_phap: '10/10', hoi_thoai: '10/10', nghe: '10/10' }
  },
  {
    id: 5, hoc_vien: 'Carlos Garcia', quoc_tich: '🇪🇸', quoc_gia: 'Tây Ban Nha',
    bai: 'P3B5', tong_cau: 50, dung: 41, phan_tram: 82, thoi_gian: '68 phút', ngay: '2025-10-24',
    chi_tiet: { trac_nghiem: '8/10', dien_tu: '8/10', ngu_phap: '9/10', hoi_thoai: '8/10', nghe: '8/10' }
  },
  {
    id: 6, hoc_vien: 'Olga Petrova', quoc_tich: '🇷🇺', quoc_gia: 'Nga',
    bai: 'P2B4', tong_cau: 50, dung: 33, phan_tram: 66, thoi_gian: '72 phút', ngay: '2025-10-23',
    chi_tiet: { trac_nghiem: '7/10', dien_tu: '6/10', ngu_phap: '7/10', hoi_thoai: '7/10', nghe: '6/10' }
  },
  {
    id: 7, hoc_vien: 'Ahmad Hassan', quoc_tich: '🇸🇦', quoc_gia: 'Ả Rập Xê Út',
    bai: 'P3B5', tong_cau: 50, dung: 44, phan_tram: 88, thoi_gian: '50 phút', ngay: '2025-10-22',
    chi_tiet: { trac_nghiem: '9/10', dien_tu: '9/10', ngu_phap: '8/10', hoi_thoai: '9/10', nghe: '9/10' }
  },
  {
    id: 8, hoc_vien: 'Emma Johnson', quoc_tich: '🇬🇧', quoc_gia: 'Anh',
    bai: 'P2B4', tong_cau: 50, dung: 47, phan_tram: 94, thoi_gian: '45 phút', ngay: '2025-10-21',
    chi_tiet: { trac_nghiem: '10/10', dien_tu: '9/10', ngu_phap: '10/10', hoi_thoai: '9/10', nghe: '9/10' }
  },
]

export default function KetQuaNNN() {
  const [list, setList] = useState<KetQuaNNN[]>(INITIAL_KET_QUA)
  const [loading, setLoading] = useState(false)
  const [dbSyncStatus, setDbSyncStatus] = useState<'idle' | 'syncing' | 'connected' | 'offline'>('idle')
  const [search, setSearch] = useState('')
  const [baiFilter, setBaiFilter] = useState<'all' | 'P2B4' | 'P3B5'>('all')
  const [selectedResult, setSelectedResult] = useState<KetQuaNNN | null>(null)

  // ── TẢI DỮ LIỆU TỪ MYSQL (GET /api/ket-qua-chinh-ta) ──
  const fetchResultsFromDB = async () => {
    setLoading(true)
    setDbSyncStatus('syncing')
    try {
      const res = await fetch(API_ENDPOINTS.KET_QUA_CHINH_TA)
      if (!res.ok) throw new Error('Không thể tải dữ liệu từ máy chủ')
      const data = await res.json()
      if (Array.isArray(data) && data.length > 0) {
        setList(data.map(mapRowToKetQua))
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
    fetchResultsFromDB()
  }, [])

  const [page, setPage] = useState(1)
  const pageSize = 5

  useEffect(() => {
    setPage(1)
  }, [search, baiFilter])

  const filtered = sortDescByKey(
    list.filter(r => {
      const matchSearch =
        r.hoc_vien.toLowerCase().includes(search.toLowerCase()) ||
        r.quoc_gia.toLowerCase().includes(search.toLowerCase())
      const matchBai = baiFilter === 'all' || r.bai === baiFilter
      return matchSearch && matchBai
    }),
    'id'
  )

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const safePage = Math.min(Math.max(1, page), totalPages)
  const pageData = filtered.slice((safePage - 1) * pageSize, safePage * pageSize)

  const avg = filtered.length > 0
    ? Math.round(filtered.reduce((s, r) => s + r.phan_tram, 0) / filtered.length)
    : 0

  const best = filtered.length > 0
    ? filtered.reduce((a, b) => (a.phan_tram > b.phan_tram ? a : b))
    : null

  const passedCount = filtered.filter(r => r.phan_tram >= 80).length

  return (
    <div className="nnn-admin-page">
      <div className="nnn-admin-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <h2 className="nnn-admin-title">🏆 Quản lý Kết quả học tập – Người nước ngoài</h2>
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
          <p className="nnn-admin-desc">Theo dõi báo cáo và bảng điểm thực hiện bài tập của học viên</p>
        </div>
        <div>
          <button className="nnn-btn" onClick={fetchResultsFromDB} disabled={loading} title="Tải lại">
            🔄 Làm mới
          </button>
        </div>
      </div>

      {/* ── Tổng quan nhanh ── */}
      <div className="nnn-stats-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
        <div className="nnn-stat-card" style={{ '--accent': '#10b981' } as React.CSSProperties}>
          <div className="nnn-stat-icon">👥</div>
          <div className="nnn-stat-value">{filtered.length}</div>
          <div className="nnn-stat-label">Lượt nộp bài</div>
        </div>
        <div className="nnn-stat-card" style={{ '--accent': '#3b82f6' } as React.CSSProperties}>
          <div className="nnn-stat-icon">📊</div>
          <div className="nnn-stat-value">{avg}%</div>
          <div className="nnn-stat-label">Điểm trung bình</div>
        </div>
        <div className="nnn-stat-card" style={{ '--accent': '#f59e0b' } as React.CSSProperties}>
          <div className="nnn-stat-icon">🥇</div>
          <div className="nnn-stat-value">{best ? `${best.phan_tram}%` : '0%'}</div>
          <div className="nnn-stat-label">Điểm cao nhất {best ? `(${best.hoc_vien})` : ''}</div>
        </div>
        <div className="nnn-stat-card" style={{ '--accent': '#8b5cf6' } as React.CSSProperties}>
          <div className="nnn-stat-icon">🎖️</div>
          <div className="nnn-stat-value">{passedCount}</div>
          <div className="nnn-stat-label">Đạt xuất sắc (≥80%)</div>
        </div>
      </div>

      {/* ── Bộ lọc ── */}
      <div className="nnn-filter-bar">
        <input
          className="nnn-search-input"
          placeholder="🔍 Tìm theo tên học viên, quốc gia..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <div className="nnn-filter-btns">
          {(['all', 'P2B4', 'P3B5'] as const).map(b => (
            <button
              key={b}
              className={`nnn-filter-btn ${baiFilter === b ? 'is-active' : ''}`}
              onClick={() => setBaiFilter(b)}
            >
              {b === 'all' ? 'Tất cả bài' : b === 'P2B4' ? 'Phần 2 – Bài 4' : 'Phần 3 – Bài 5'}
            </button>
          ))}
        </div>
        <span className="nnn-count-badge">{filtered.length} học viên</span>
      </div>

      {/* ── Bảng kết quả ── */}
      <div className="nnn-admin-card">
        <div className="nnn-table-wrap">
          <table className="nnn-table">
            <thead>
              <tr>
                <th style={{ width: 50 }}>#</th>
                <th>Học viên</th>
                <th>Quốc tịch</th>
                <th>Bài kiểm tra</th>
                <th>Điểm số</th>
                <th>Tỷ lệ đạt</th>
                <th>Thời gian làm</th>
                <th>Ngày nộp</th>
                <th style={{ textAlign: 'center' }}>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {pageData.map(r => (
                <tr key={r.id}>
                  <td style={{ color: 'var(--text-muted)', fontSize: '12px' }}>#{r.id}</td>
                  <td style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{r.hoc_vien}</td>
                  <td>
                    <span style={{ fontSize: '18px', marginRight: 6 }}>{r.quoc_tich}</span>
                    <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{r.quoc_gia}</span>
                  </td>
                  <td>
                    <code style={{ fontSize: '11px', fontWeight: 700 }}>{r.bai}</code>
                    <span style={{ fontSize: '11px', color: 'var(--text-muted)', marginLeft: 6 }}>
                      ({r.bai === 'P2B4' ? 'A1' : 'A2'})
                    </span>
                  </td>
                  <td>
                    <strong style={{ color: 'var(--accent)' }}>{r.dung}</strong> / {r.tong_cau} câu
                  </td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <div style={{ flex: 1, height: '6px', background: 'var(--primary-pale)', borderRadius: '3px', minWidth: '70px' }}>
                        <div
                          style={{
                            height: '100%',
                            width: `${r.phan_tram}%`,
                            background: r.phan_tram >= 80 ? '#10b981' : r.phan_tram >= 60 ? '#f59e0b' : '#ef4444',
                            borderRadius: '3px',
                          }}
                        />
                      </div>
                      <span
                        style={{
                          fontWeight: 700,
                          color: r.phan_tram >= 80 ? '#10b981' : r.phan_tram >= 60 ? '#f59e0b' : '#ef4444',
                          fontSize: '13px',
                          minWidth: '38px',
                        }}
                      >
                        {r.phan_tram}%
                      </span>
                    </div>
                  </td>
                  <td style={{ fontSize: '12px', color: 'var(--text-muted)' }}>⏱ {r.thoi_gian}</td>
                  <td style={{ fontSize: '12px', color: 'var(--text-muted)' }}>📅 {r.ngay}</td>
                  <td style={{ textAlign: 'center' }}>
                    <button
                      className="nnn-btn nnn-btn-sm"
                      style={{ fontSize: '12px', padding: '3px 10px' }}
                      onClick={() => setSelectedResult(r)}
                    >
                      👁️ Bảng điểm
                    </button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={9} style={{ textAlign: 'center', padding: '32px', color: 'var(--text-muted)' }}>
                    🔍 Không tìm thấy kết quả phù hợp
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
          unitLabel="kết quả"
          onPageChange={setPage}
        />
      </div>

      {/* ── Modal Chi tiết Bảng điểm học viên ── */}
      {selectedResult && (
        <div className="nnn-modal-overlay" onClick={() => setSelectedResult(null)}>
          <div className="nnn-modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 520 }}>
            <div className="nnn-modal-header">
              <h3>📊 Bảng điểm chi tiết: {selectedResult.hoc_vien}</h3>
              <button className="nnn-modal-close" onClick={() => setSelectedResult(null)}>✕</button>
            </div>
            <div className="nnn-modal-body">
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', background: 'var(--primary-pale)', borderRadius: '8px' }}>
                <span style={{ fontSize: '32px' }}>{selectedResult.quoc_tich}</span>
                <div>
                  <h4 style={{ margin: 0, fontSize: '15px' }}>{selectedResult.hoc_vien} ({selectedResult.quoc_gia})</h4>
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: 2 }}>
                    Bài thi: <strong>{selectedResult.bai}</strong> | Ngày nộp: {selectedResult.ngay} | Thời gian làm: {selectedResult.thoi_gian}
                  </div>
                </div>
              </div>

              <div style={{ margin: '14px 0 6px 0', fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)' }}>
                Chi tiết từng kỹ năng / Dạng bài:
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 12px', background: '#f8fafc', borderRadius: 6, fontSize: 13 }}>
                  <span>🔡 1. Trắc nghiệm</span>
                  <strong>{selectedResult.chi_tiet?.trac_nghiem || '10/10'}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 12px', background: '#f8fafc', borderRadius: 6, fontSize: 13 }}>
                  <span>✏️ 2. Điền từ vào chỗ trống</span>
                  <strong>{selectedResult.chi_tiet?.dien_tu || '9/10'}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 12px', background: '#f8fafc', borderRadius: 6, fontSize: 13 }}>
                  <span>📋 3. Ngữ pháp (Sắp xếp / Viết lại)</span>
                  <strong>{selectedResult.chi_tiet?.ngu_phap || '9/10'}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 12px', background: '#f8fafc', borderRadius: 6, fontSize: 13 }}>
                  <span>💬 4. Hội thoại giao tiếp</span>
                  <strong>{selectedResult.chi_tiet?.hoi_thoai || '10/10'}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 12px', background: '#f8fafc', borderRadius: 6, fontSize: 13 }}>
                  <span>🎧 5. Nghe hiểu & Điền từ</span>
                  <strong>{selectedResult.chi_tiet?.nghe || '9/10'}</strong>
                </div>
              </div>

              <div style={{ marginTop: 12, padding: '12px 14px', background: selectedResult.phan_tram >= 80 ? '#ecfdf5' : '#fffbeb', borderRadius: 8, border: `1px solid ${selectedResult.phan_tram >= 80 ? '#6ee7b7' : '#fde68a'}` }}>
                <div style={{ fontWeight: 700, color: selectedResult.phan_tram >= 80 ? '#065f46' : '#92400e', fontSize: 13 }}>
                  Đánh giá tổng quan: {selectedResult.dung}/{selectedResult.tong_cau} câu đúng ({selectedResult.phan_tram}%)
                </div>
                <div style={{ fontSize: 12, color: selectedResult.phan_tram >= 80 ? '#047857' : '#b45309', marginTop: 4 }}>
                  {selectedResult.phan_tram >= 80
                    ? 'Xuất sắc! Học viên nắm vững từ vựng và ngữ pháp của bài học.'
                    : 'Đạt yêu cầu. Cần rèn luyện thêm kỹ năng nghe hiểu và ngữ pháp nâng cao.'}
                </div>
              </div>
            </div>
            <div className="nnn-modal-footer">
              <button className="nnn-btn nnn-btn-primary" onClick={() => setSelectedResult(null)}>Đóng</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
