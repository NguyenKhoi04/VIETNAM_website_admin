// ============================================================
// tu-vung-nnn.tsx – Quản lý từ vựng khu vực Người nước ngoài
// ============================================================
import { useState } from 'react'

interface TuVungNNN {
  id: number
  tu: string
  phien_am: string
  nghia: string
  cap_do: string
  chu_de: string
  vi_du: string
  bai: string
  trang_thai: 'active' | 'inactive'
}

const MOCK_TU_VUNG: TuVungNNN[] = [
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
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<'all' | 'A1' | 'A2'>('all')
  const [showModal, setShowModal] = useState(false)

  const filtered = MOCK_TU_VUNG.filter(t => {
    const matchSearch =
      t.tu.toLowerCase().includes(search.toLowerCase()) ||
      t.nghia.toLowerCase().includes(search.toLowerCase()) ||
      t.chu_de.toLowerCase().includes(search.toLowerCase())
    const matchCap = filter === 'all' || t.cap_do === filter
    return matchSearch && matchCap
  })

  return (
    <div className="nnn-admin-page">
      <div className="nnn-admin-header">
        <div>
          <h2 className="nnn-admin-title">🔤 Quản lý Từ vựng – Người nước ngoài</h2>
          <p className="nnn-admin-desc">Danh sách từ vựng trong các bài tập tổng hợp A1, A2</p>
        </div>
        <button className="nnn-btn nnn-btn-primary" onClick={() => setShowModal(true)}>
          ＋ Thêm từ vựng
        </button>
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

      {/* ── Bảng ── */}
      <div className="nnn-admin-card">
        <div className="nnn-table-wrap">
          <table className="nnn-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Từ vựng</th>
                <th>Phiên âm</th>
                <th>Nghĩa</th>
                <th>Cấp độ</th>
                <th>Chủ đề</th>
                <th>Ví dụ</th>
                <th>Bài</th>
                <th>Trạng thái</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(t => (
                <tr key={t.id}>
                  <td style={{ color: 'var(--text-muted)', fontSize: '12px' }}>#{t.id}</td>
                  <td style={{ fontWeight: 700, color: 'var(--primary)' }}>{t.tu}</td>
                  <td style={{ fontFamily: 'monospace', color: 'var(--text-muted)' }}>{t.phien_am}</td>
                  <td>{t.nghia}</td>
                  <td>
                    <span className={`nnn-level-badge ${t.cap_do === 'A2' ? 'nnn-level-a2' : ''}`}>
                      {t.cap_do}
                    </span>
                  </td>
                  <td><span className="nnn-chip-tag">{t.chu_de}</span></td>
                  <td style={{ fontSize: '12px', color: 'var(--text-muted)', maxWidth: '200px' }}>{t.vi_du}</td>
                  <td><code style={{ fontSize: '11px' }}>{t.bai}</code></td>
                  <td>
                    <span className={`status-badge ${t.trang_thai === 'active' ? 'status-active' : 'status-inactive'}`}>
                      {t.trang_thai === 'active' ? '● Hiển thị' : '○ Ẩn'}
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
                  <td colSpan={10} style={{ textAlign: 'center', padding: '32px', color: 'var(--text-muted)' }}>
                    🔍 Không tìm thấy từ vựng phù hợp
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── Modal thêm từ ── */}
      {showModal && (
        <div className="nnn-modal-overlay" onClick={() => setShowModal(false)}>
          <div className="nnn-modal" onClick={e => e.stopPropagation()}>
            <div className="nnn-modal-header">
              <h3>＋ Thêm từ vựng mới</h3>
              <button className="nnn-modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <div className="nnn-modal-body">
              <div className="nnn-form-row">
                <label>Từ vựng *</label>
                <input className="nnn-input nnn-input-wide" placeholder="vd: xin chào" />
              </div>
              <div className="nnn-form-row">
                <label>Phiên âm</label>
                <input className="nnn-input nnn-input-wide" placeholder="vd: xin tʃào" />
              </div>
              <div className="nnn-form-row">
                <label>Nghĩa *</label>
                <input className="nnn-input nnn-input-wide" placeholder="vd: Hello" />
              </div>
              <div className="nnn-form-row">
                <label>Cấp độ</label>
                <select className="nnn-input nnn-input-wide">
                  <option value="A1">A1</option>
                  <option value="A2">A2</option>
                  <option value="B1">B1</option>
                </select>
              </div>
              <div className="nnn-form-row">
                <label>Chủ đề</label>
                <input className="nnn-input nnn-input-wide" placeholder="vd: Chào hỏi" />
              </div>
              <div className="nnn-form-row">
                <label>Ví dụ</label>
                <input className="nnn-input nnn-input-wide" placeholder="Câu ví dụ..." />
              </div>
            </div>
            <div className="nnn-modal-footer">
              <button className="nnn-btn" onClick={() => setShowModal(false)}>Huỷ</button>
              <button className="nnn-btn nnn-btn-primary" onClick={() => setShowModal(false)}>Lưu từ vựng</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
