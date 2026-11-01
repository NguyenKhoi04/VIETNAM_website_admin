// ============================================================
// tong-quan-nnn.tsx – Tổng quan khu vực Người nước ngoài (Admin)
// ============================================================
import React from 'react'
import { EXERCISE_SETS } from './exerciseData'

const STATS = [
  { icon: '👥', value: '342', label: 'Học viên nước ngoài', color: '#3b82f6' },
  { icon: '📝', value: '2',   label: 'Bài tập tổng hợp',    color: '#8b5cf6' },
  { icon: '✅', value: '100', label: 'Tổng số câu hỏi',     color: '#10b981' },
  { icon: '📊', value: '81%', label: 'Tỷ lệ hoàn thành',    color: '#f59e0b' },
]

const SECTION_BREAKDOWN = [
  { label: 'Trắc nghiệm',    count: 20, icon: '🔡', color: '#3b82f6' },
  { label: 'Điền từ',        count: 20, icon: '✏️', color: '#8b5cf6' },
  { label: 'Ngữ pháp',       count: 20, icon: '📋', color: '#10b981' },
  { label: 'Hội thoại',      count: 20, icon: '💬', color: '#f59e0b' },
  { label: 'Nghe & Điền từ', count: 20, icon: '🎧', color: '#ec4899' },
]

export default function TongQuanNNN() {
  return (
    <div className="nnn-admin-page">
      {/* ── Tiêu đề trang ── */}
      <div className="nnn-admin-header">
        <div>
          <h2 className="nnn-admin-title">🌏 Bảng điều khiển – Người nước ngoài (Admin)</h2>
          <p className="nnn-admin-desc">
            Quản trị toàn diện ngân hàng câu hỏi, bài tập, từ vựng và ngữ pháp tiếng Việt dành cho người nước ngoài
          </p>
        </div>
      </div>

      {/* ── Thống kê ── */}
      <div className="nnn-stats-grid">
        {STATS.map((s, i) => (
          <div key={i} className="nnn-stat-card" style={{ '--accent': s.color } as React.CSSProperties}>
            <div className="nnn-stat-icon">{s.icon}</div>
            <div className="nnn-stat-value">{s.value}</div>
            <div className="nnn-stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      {/* ── Danh sách bài tập ── */}
      <div className="nnn-admin-grid">
        <div className="nnn-admin-card">
          <h3 className="nnn-admin-card-title">📚 Danh sách bài tập tổng hợp trong hệ thống</h3>
          <div className="nnn-table-wrap">
            <table className="nnn-table">
              <thead>
                <tr>
                  <th>Mã bài</th>
                  <th>Tên bài</th>
                  <th>Cấp độ</th>
                  <th>Tuần</th>
                  <th>Số câu hỏi</th>
                  <th>Trạng thái</th>
                </tr>
              </thead>
              <tbody>
                {EXERCISE_SETS.map(s => (
                  <tr key={s.id}>
                    <td><code style={{ fontWeight: 700 }}>{s.id.toUpperCase()}</code></td>
                    <td style={{ fontWeight: 600 }}>{s.title}</td>
                    <td>
                      <span className={`nnn-level-badge ${s.level === 'A2' ? 'nnn-level-a2' : ''}`}>
                        {s.level}
                      </span>
                    </td>
                    <td>Tuần {s.week}</td>
                    <td><strong>50 câu</strong></td>
                    <td><span className="status-badge status-active">● Hoạt động</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="nnn-admin-card">
          <h3 className="nnn-admin-card-title">📊 Phân bổ ngân hàng câu hỏi theo dạng bài</h3>
          {SECTION_BREAKDOWN.map(s => (
            <div key={s.label} style={{ marginBottom: '14px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '4px' }}>
                <span style={{ color: 'var(--text-secondary)' }}>{s.icon} {s.label}</span>
                <span style={{ fontWeight: 700, color: s.color }}>{s.count} câu (2 bài)</span>
              </div>
              <div style={{ height: '6px', background: 'var(--primary-pale)', borderRadius: '4px', overflow: 'hidden' }}>
                <div
                  style={{
                    height: '100%',
                    width: '100%',
                    background: s.color,
                    borderRadius: '4px',
                    transition: 'width 0.8s ease',
                  }}
                />
              </div>
            </div>
          ))}
          <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '12px' }}>
            ✅ Mỗi bài gồm <strong>5 dạng</strong> × <strong>10 câu</strong> = <strong>50 câu</strong> chuẩn hóa.
          </p>
        </div>
      </div>

      {/* ── Cấu hình & Nguyên tắc hệ thống ── */}
      <div className="nnn-admin-card" style={{ marginTop: '20px' }}>
        <h3 className="nnn-admin-card-title">⚙️ Cấu hình hệ thống đánh giá & quản trị bài tập</h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', fontSize: '13px' }}>
          <div>
            <h4 style={{ color: 'var(--accent)', marginBottom: '8px' }}>🛠️ Quyền Quản trị viên (Admin)</h4>
            <ul style={{ listStyle: 'none', padding: 0, lineHeight: '2' }}>
              <li>• Quản lý ngân hàng câu hỏi theo 5 dạng bài độc lập</li>
              <li>• Thêm mới, chỉnh sửa nội dung và đáp án chuẩn</li>
              <li>• Bật / Tắt trạng thái kích hoạt của từng câu hỏi</li>
              <li>• Tra cứu bảng điểm, tiến độ và tỷ lệ đạt của từng học viên</li>
              <li>• Thêm và chuẩn hóa kho từ vựng và cấu trúc ngữ pháp</li>
            </ul>
          </div>
          <div>
            <h4 style={{ color: '#059669', marginBottom: '8px' }}>🎯 Tiêu chí hoàn thành của học viên</h4>
            <ul style={{ listStyle: 'none', padding: 0, lineHeight: '2' }}>
              <li>• Đạt ≥ 80% tổng điểm để được cấp chứng nhận hoàn thành</li>
              <li>• Hệ thống tự động lưu trữ lịch sử làm bài và thời gian hoàn thành</li>
              <li>• Hỗ trợ phiên âm IPA và audio phát âm tiếng Việt chuẩn</li>
              <li>• Tự động đối chiếu đáp án và đưa ra gợi ý giải thích cụ thể</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}
