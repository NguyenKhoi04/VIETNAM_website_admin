// ============================================================
// ket-qua-nnn.tsx – Kết quả học tập khu vực Người nước ngoài
// ============================================================

interface KetQuaNNN {
  id: number
  hoc_vien: string
  quoc_tich: string
  bai: string
  tong_cau: number
  dung: number
  phan_tram: number
  thoi_gian: string
  ngay: string
}

const MOCK_KET_QUA: KetQuaNNN[] = [
  { id: 1, hoc_vien: 'John Smith',       quoc_tich: '🇺🇸', bai: 'P2B4', tong_cau: 50, dung: 48, phan_tram: 96, thoi_gian: '42 phút', ngay: '2025-10-28' },
  { id: 2, hoc_vien: 'Marie Dupont',     quoc_tich: '🇫🇷', bai: 'P2B4', tong_cau: 50, dung: 45, phan_tram: 90, thoi_gian: '55 phút', ngay: '2025-10-27' },
  { id: 3, hoc_vien: 'Tanaka Kenji',     quoc_tich: '🇯🇵', bai: 'P3B5', tong_cau: 50, dung: 38, phan_tram: 76, thoi_gian: '61 phút', ngay: '2025-10-26' },
  { id: 4, hoc_vien: 'Kim Minji',        quoc_tich: '🇰🇷', bai: 'P2B4', tong_cau: 50, dung: 50, phan_tram: 100, thoi_gian: '38 phút', ngay: '2025-10-25' },
  { id: 5, hoc_vien: 'Carlos Garcia',    quoc_tich: '🇪🇸', bai: 'P3B5', tong_cau: 50, dung: 41, phan_tram: 82, thoi_gian: '68 phút', ngay: '2025-10-24' },
  { id: 6, hoc_vien: 'Olga Petrova',     quoc_tich: '🇷🇺', bai: 'P2B4', tong_cau: 50, dung: 33, phan_tram: 66, thoi_gian: '72 phút', ngay: '2025-10-23' },
  { id: 7, hoc_vien: 'Ahmad Hassan',     quoc_tich: '🇸🇦', bai: 'P3B5', tong_cau: 50, dung: 44, phan_tram: 88, thoi_gian: '50 phút', ngay: '2025-10-22' },
  { id: 8, hoc_vien: 'Emma Johnson',     quoc_tich: '🇬🇧', bai: 'P2B4', tong_cau: 50, dung: 47, phan_tram: 94, thoi_gian: '45 phút', ngay: '2025-10-21' },
]

export default function KetQuaNNN() {
  const avg = Math.round(MOCK_KET_QUA.reduce((s, r) => s + r.phan_tram, 0) / MOCK_KET_QUA.length)
  const best = MOCK_KET_QUA.reduce((a, b) => a.phan_tram > b.phan_tram ? a : b)
  const total = MOCK_KET_QUA.length

  return (
    <div className="nnn-admin-page">
      <div className="nnn-admin-header">
        <div>
          <h2 className="nnn-admin-title">🏆 Kết quả học tập – Người nước ngoài</h2>
          <p className="nnn-admin-desc">Theo dõi tiến độ và kết quả làm bài của học viên</p>
        </div>
      </div>

      {/* ── Tổng quan nhanh ── */}
      <div className="nnn-stats-grid" style={{ gridTemplateColumns: 'repeat(3,1fr)' }}>
        <div className="nnn-stat-card" style={{ '--accent': '#10b981' } as React.CSSProperties}>
          <div className="nnn-stat-icon">👥</div>
          <div className="nnn-stat-value">{total}</div>
          <div className="nnn-stat-label">Lượt làm bài</div>
        </div>
        <div className="nnn-stat-card" style={{ '--accent': '#3b82f6' } as React.CSSProperties}>
          <div className="nnn-stat-icon">📊</div>
          <div className="nnn-stat-value">{avg}%</div>
          <div className="nnn-stat-label">Điểm trung bình</div>
        </div>
        <div className="nnn-stat-card" style={{ '--accent': '#f59e0b' } as React.CSSProperties}>
          <div className="nnn-stat-icon">🥇</div>
          <div className="nnn-stat-value">{best.phan_tram}%</div>
          <div className="nnn-stat-label">Điểm cao nhất ({best.hoc_vien})</div>
        </div>
      </div>

      {/* ── Bảng kết quả ── */}
      <div className="nnn-admin-card">
        <div className="nnn-table-wrap">
          <table className="nnn-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Học viên</th>
                <th>Quốc tịch</th>
                <th>Bài</th>
                <th>Đúng / Tổng</th>
                <th>Phần trăm</th>
                <th>Thời gian</th>
                <th>Ngày làm</th>
                <th>Kết quả</th>
              </tr>
            </thead>
            <tbody>
              {MOCK_KET_QUA.map(r => (
                <tr key={r.id}>
                  <td style={{ color: 'var(--text-muted)', fontSize: '12px' }}>#{r.id}</td>
                  <td style={{ fontWeight: 600 }}>{r.hoc_vien}</td>
                  <td style={{ fontSize: '20px', textAlign: 'center' }}>{r.quoc_tich}</td>
                  <td><code style={{ fontSize: '11px' }}>{r.bai}</code></td>
                  <td style={{ fontWeight: 700 }}>{r.dung}/{r.tong_cau}</td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <div style={{ flex: 1, height: '6px', background: 'var(--primary-pale)', borderRadius: '3px', minWidth: '60px' }}>
                        <div style={{
                          height: '100%',
                          width: `${r.phan_tram}%`,
                          background: r.phan_tram >= 80 ? '#10b981' : r.phan_tram >= 60 ? '#f59e0b' : '#ef4444',
                          borderRadius: '3px',
                        }} />
                      </div>
                      <span style={{
                        fontWeight: 700,
                        color: r.phan_tram >= 80 ? '#10b981' : r.phan_tram >= 60 ? '#f59e0b' : '#ef4444',
                        fontSize: '13px',
                        minWidth: '38px',
                      }}>{r.phan_tram}%</span>
                    </div>
                  </td>
                  <td style={{ color: 'var(--text-muted)' }}>{r.thoi_gian}</td>
                  <td style={{ color: 'var(--text-muted)', fontSize: '12px' }}>{r.ngay}</td>
                  <td>
                    <span className={`status-badge ${r.phan_tram >= 60 ? 'status-active' : 'status-inactive'}`}>
                      {r.phan_tram >= 60 ? '✓ Đạt' : '✗ Chưa đạt'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
