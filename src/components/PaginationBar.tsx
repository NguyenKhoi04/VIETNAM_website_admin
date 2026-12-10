import React from 'react'

export interface PaginationBarProps {
  page: number
  totalItems: number
  pageSize?: number
  unitLabel?: string
  onPageChange: (nextPage: number) => void
}

/**
 * Sắp xếp mảng bản ghi từ lớn đến nhỏ (DESC) theo khóa chỉ định.
 * Ưu tiên so sánh số (Number), nếu không phải số thì so sánh chuỗi tự nhiên giảm dần.
 */
export function sortDescByKey<T>(items: readonly T[], key: keyof T | string): T[] {
  return [...items].sort((a: any, b: any) => {
    const valA = a?.[key]
    const valB = b?.[key]

    const numA = valA !== null && valA !== undefined && valA !== '' ? Number(valA) : NaN
    const numB = valB !== null && valB !== undefined && valB !== '' ? Number(valB) : NaN

    if (!Number.isNaN(numA) && !Number.isNaN(numB)) {
      return numB - numA
    }

    return String(valB ?? '').localeCompare(String(valA ?? ''), 'vi', { numeric: true })
  })
}

/**
 * Tạo dãy nút số trang có dấu '...' theo mẫu: 1 2 3 ... 10
 */
function buildPageTokens(currentPage: number, totalPages: number): (number | 'ellipsis-start' | 'ellipsis-end')[] {
  if (totalPages <= 5) {
    return Array.from({ length: totalPages }, (_, i) => i + 1)
  }

  if (currentPage <= 2) {
    return [1, 2, 3, 'ellipsis-end', totalPages]
  }

  if (currentPage === 3) {
    return [1, 2, 3, 4, 'ellipsis-end', totalPages]
  }

  if (currentPage >= totalPages - 1) {
    return [1, 'ellipsis-start', totalPages - 2, totalPages - 1, totalPages]
  }

  if (currentPage === totalPages - 2) {
    return [1, 'ellipsis-start', totalPages - 3, totalPages - 2, totalPages - 1, totalPages]
  }

  return [
    1,
    'ellipsis-start',
    currentPage - 1,
    currentPage,
    currentPage + 1,
    'ellipsis-end',
    totalPages,
  ]
}

export default function PaginationBar({
  page,
  totalItems,
  pageSize = 5,
  unitLabel = 'bản ghi',
  onPageChange,
}: PaginationBarProps) {
  if (totalItems <= 0) return null

  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize))
  const safePage = Math.min(Math.max(1, page), totalPages)
  const start = (safePage - 1) * pageSize + 1
  const end = Math.min(safePage * pageSize, totalItems)
  const tokens = buildPageTokens(safePage, totalPages)

  return (
    <div className="pagination">
      <div className="pagination-info">
        Hiển thị {start}–{end} / <strong>{totalItems}</strong> {unitLabel}
      </div>

      <div className="pagination-controls">
        <button
          type="button"
          className="page-btn"
          disabled={safePage <= 1}
          onClick={() => onPageChange(1)}
          title="Trang đầu"
        >
          {'<<'}
        </button>

        <button
          type="button"
          className="page-btn"
          disabled={safePage <= 1}
          onClick={() => onPageChange(Math.max(1, safePage - 1))}
          title="Trang trước"
        >
          {'<'}
        </button>

        {tokens.map(token => {
          if (token === 'ellipsis-start' || token === 'ellipsis-end') {
            return (
              <span key={token} className="page-ellipsis">
                ...
              </span>
            )
          }

          return (
            <button
              key={token}
              type="button"
              className={`page-btn ${safePage === token ? 'active' : ''}`}
              onClick={() => onPageChange(token)}
            >
              {token}
            </button>
          )
        })}

        <button
          type="button"
          className="page-btn"
          disabled={safePage >= totalPages}
          onClick={() => onPageChange(Math.min(totalPages, safePage + 1))}
          title="Trang sau"
        >
          {'>'}
        </button>

        <button
          type="button"
          className="page-btn"
          disabled={safePage >= totalPages}
          onClick={() => onPageChange(totalPages)}
          title="Trang cuối"
        >
          {'>>'}
        </button>
      </div>
    </div>
  )
}

