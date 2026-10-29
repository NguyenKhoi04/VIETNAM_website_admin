// ============================================================
// ngu-phap-nnn.tsx – Quản lý ngữ pháp khu vực Người nước ngoài
// ============================================================
import { useState } from 'react'

interface NguPhapNNN {
  id: number
  tieu_de: string
  cap_do: string
  quy_tac: string
  vi_du: string
  bai: string
  so_cau: number
  trang_thai: 'active' | 'inactive'
}

const MOCK_NGU_PHAP: NguPhapNNN[] = [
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
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<'all' | 'A1' | 'A2'>('all')
  const [showModal, setShowModal] = useState(false)

  const filtered = MOCK_NGU_PHAP.filter(g => {
    const matchSearch =
      g.tieu_de.toLowerCase().includes(search.toLowerCase()) ||
      g.quy_tac.toLowerCase().includes(search.toLowerCase())
    const matchCap = filter === 'all' || g.cap_do === filter
    return matchSearch && matchCap
  })

  return (
    <div className="nnn-admin-page">
      <div className="nnn-admin-header">
        <div>
          <h2 className="nnn-admin-title">📋 Quản lý Ngữ pháp – Người nước ngoài</h2>
          <p className="nnn-admin-desc">Các điểm ngữ pháp được sử dụng trong bài tập tổng hợp A1, A2</p>
        </div>
        <button className="nnn-btn nnn-btn-primary" onClick={() => setShowModal(true)}>
          ＋ Thêm ngữ pháp
        </button>
      </div>

      {/* ── Bộ lọc ── */}
      <div className="nnn-filter-bar">
        <input
          className="nnn-search-input"
          placeholder="🔍 Tìm theo tiêu đề, quy tắc..."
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
                <th>ID</th>
                <th>Tiêu đề</th>
                <th>Cấp độ</th>
                <th>Quy tắc</th>
                <th>Ví dụ</th>
                <th>Bài</th>
                <th>Số câu</th>
                <th>Trạng thái</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(g => (
                <tr key={g.id}>
                  <td style={{ color: 'var(--text-muted)', fontSize: '12px' }}>#{g.id}</td>
                  <td style={{ fontWeight: 600 }}>{g.tieu_de}</td>
                  <td>
                    <span className={`nnn-level-badge ${g.cap_do === 'A2' ? 'nnn-level-a2' : ''}`}>
                      {g.cap_do}
                    </span>
                  </td>
                  <td style={{ fontSize: '12px', color: 'var(--text-muted)', maxWidth: '180px' }}>{g.quy_tac}</td>
                  <td style={{ fontSize: '12px', color: 'var(--text-secondary)', maxWidth: '200px' }}><em>{g.vi_du}</em></td>
                  <td><code style={{ fontSize: '11px' }}>{g.bai}</code></td>
                  <td style={{ textAlign: 'center' }}><strong>{g.so_cau}</strong></td>
                  <td>
                    <span className={`status-badge ${g.trang_thai === 'active' ? 'status-active' : 'status-inactive'}`}>
                      {g.trang_thai === 'active' ? '● Hiển thị' : '○ Ẩn'}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '4px' }}>
                      <button className="nnn-btn nnn-btn-sm" style={{ padding: '2px 8px', fontSize: '11px' }}>✏️ Sửa</button>
                      <button className="nnn-btn nnn-btn-sm" style={{ padding: '2px 8px', fontSize: '11px', color: '#ef4444' }}>🗑️</button>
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
      </div>

      {/* ── Modal ── */}
      {showModal && (
        <div className="nnn-modal-overlay" onClick={() => setShowModal(false)}>
          <div className="nnn-modal" onClick={e => e.stopPropagation()}>
            <div className="nnn-modal-header">
              <h3>＋ Thêm điểm ngữ pháp mới</h3>
              <button className="nnn-modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <div className="nnn-modal-body">
              <div className="nnn-form-row">
                <label>Tiêu đề *</label>
                <input className="nnn-input nnn-input-wide" placeholder="vd: Câu khẳng định – &quot;là&quot;" />
              </div>
              <div className="nnn-form-row">
                <label>Cấp độ</label>
                <select className="nnn-input nnn-input-wide">
                  <option>A1</option><option>A2</option><option>B1</option>
                </select>
              </div>
              <div className="nnn-form-row">
                <label>Quy tắc *</label>
                <input className="nnn-input nnn-input-wide" placeholder="vd: Chủ ngữ + là + Danh từ" />
              </div>
              <div className="nnn-form-row">
                <label>Ví dụ</label>
                <textarea className="nnn-input nnn-input-wide" rows={2} placeholder="Các câu ví dụ..." />
              </div>
            </div>
            <div className="nnn-modal-footer">
              <button className="nnn-btn" onClick={() => setShowModal(false)}>Huỷ</button>
              <button className="nnn-btn nnn-btn-primary" onClick={() => setShowModal(false)}>Lưu ngữ pháp</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
