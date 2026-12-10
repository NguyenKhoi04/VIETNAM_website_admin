import { useMemo, useState } from 'react'
import PaginationBar, { sortDescByKey } from './PaginationBar'

interface Column<T> {
  key: keyof T
  label: string
  render?: (value: T[keyof T], row: T) => React.ReactNode
}

interface DataTableProps<T> {
  title: string
  icon: string
  columns: Column<T>[]
  data: T[]
  pageSize?: number
  rowKey?: keyof T  // field dùng làm key cho mỗi row (mặc định 'id')
}

export default function DataTable<T extends object>({
  title,
  icon,
  columns,
  data,
  pageSize = 5,
  rowKey = 'id' as keyof T,
}: DataTableProps<T>) {
  const [page, setPage] = useState(1)
  const sortedData = useMemo(() => sortDescByKey(data, rowKey), [data, rowKey])
  const totalPages = Math.max(1, Math.ceil(sortedData.length / pageSize))
  const safePage = Math.min(Math.max(1, page), totalPages)
  const start = (safePage - 1) * pageSize
  const pageData = sortedData.slice(start, start + pageSize)

  return (
    <div className="table-container">
      <div className="table-header">
        <div className="table-title-badge">
          <span>{icon}</span>
          <span>{title}</span>
          <span style={{
            background: 'rgba(255,255,255,0.25)',
            borderRadius: '12px',
            padding: '2px 8px',
            fontSize: '12px',
          }}>
            {data.length}
          </span>
        </div>
        <div className="table-actions">
          <button className="btn btn-outline" id="btn-filter">
            🔍 Lọc
          </button>
          <button className="btn btn-primary" id="btn-add">
            ＋ Thêm mới
          </button>
        </div>
      </div>

      <div className="table-scroll-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th style={{ width: '48px' }}>#</th>
              {columns.map(col => (
                <th key={String(col.key)}>{col.label}</th>
              ))}
              <th style={{ width: '100px', textAlign: 'center' }}>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {pageData.length === 0 ? (
              <tr>
                <td colSpan={columns.length + 2}>
                  <div className="empty-state">
                    <div className="empty-icon">📭</div>
                    <div className="empty-title">Không có dữ liệu</div>
                    <div className="empty-desc">Chưa có bản ghi nào trong bảng này</div>
                  </div>
                </td>
              </tr>
            ) : (
              pageData.map((row, idx) => (
                <tr key={String(row[rowKey])}>
                  <td style={{ color: 'var(--text-muted)', fontWeight: 500 }}>
                    {start + idx + 1}
                  </td>
                  {columns.map(col => (
                    <td key={String(col.key)} title={String(row[col.key])}>
                      {col.render ? (
                        col.render(row[col.key], row)
                      ) : String(col.key) === 'trang_thai' ? (
                        <span
                          className={`status-badge ${
                            Number(row[col.key]) === 1 || row[col.key] === 'active'
                              ? 'status-active'
                              : 'status-inactive'
                          }`}
                        >
                          {Number(row[col.key]) === 1 || row[col.key] === 'active' ? 'Mở' : 'Đóng'}
                        </span>
                      ) : (
                        String(row[col.key])
                      )}
                    </td>
                  ))}
                  <td>
                    <div style={{ display: 'flex', gap: '6px', justifyContent: 'center' }}>
                      <button
                      id={`edit-btn-${String(row[rowKey])}`}
                        style={{
                          width: '28px', height: '28px', borderRadius: '6px',
                          background: 'rgba(94,184,212,0.12)', border: '1px solid var(--border)',
                          cursor: 'pointer', fontSize: '13px', transition: 'var(--transition)',
                        }}
                        onMouseEnter={e => {
                          e.currentTarget.style.background = 'var(--primary-light)'
                          e.currentTarget.style.transform = 'scale(1.1)'
                        }}
                        onMouseLeave={e => {
                          e.currentTarget.style.background = 'rgba(94,184,212,0.12)'
                          e.currentTarget.style.transform = 'scale(1)'
                        }}
                        title="Chỉnh sửa"
                      >
                        ✏️
                      </button>
                      <button
                        id={`delete-btn-${String(row[rowKey])}`}
                        style={{
                          width: '28px', height: '28px', borderRadius: '6px',
                          background: 'rgba(231,76,60,0.08)', border: '1px solid rgba(231,76,60,0.2)',
                          cursor: 'pointer', fontSize: '13px', transition: 'var(--transition)',
                        }}
                        onMouseEnter={e => {
                          e.currentTarget.style.background = 'rgba(231,76,60,0.15)'
                          e.currentTarget.style.transform = 'scale(1.1)'
                        }}
                        onMouseLeave={e => {
                          e.currentTarget.style.background = 'rgba(231,76,60,0.08)'
                          e.currentTarget.style.transform = 'scale(1)'
                        }}
                        title="Xóa"
                      >
                        ❌
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <PaginationBar
        page={safePage}
        totalItems={sortedData.length}
        pageSize={pageSize}
        unitLabel="bản ghi"
        onPageChange={setPage}
      />
    </div>
  )
}
