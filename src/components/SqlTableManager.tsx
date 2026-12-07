// ============================================================================
// SqlTableManager.tsx – Bộ quản trị trực tiếp bảng SQL (CRUD đầy đủ)
// Tự động hiển thị ô to rộng, có xuống dòng (tối thiểu >= 10 dòng) cho mọi cột
// chứa văn bản dài, varchar dài, text, longtext hoặc JSON.
// ============================================================================
import React, { useState, useEffect, useMemo, useCallback } from 'react'
import BASE_URL, { API_ENDPOINTS } from '../config/apiConfig'
import { SqlPhuongAnField, renderPhuongAnPreview } from './PhuongAnMenuInput'
import './SqlTableManager.css'

export type SqlFieldType =
  | 'number'
  | 'text'
  | 'textarea'
  | 'json'
  | 'enum'
  | 'boolean'
  | 'fk'
  | 'image'
  | 'audio'
  | 'video'
  | 'datetime'

export interface EnumOption {
  value: string | number
  label: string
}

export interface ForeignKeyConfig {
  table: string
  valueKey: string
  labelBuilder: (row: Record<string, any>) => string
  filterRow?: (row: Record<string, any>) => boolean
}

export interface SqlColumnDef {
  key: string
  label: string
  sqlType?: string
  type?: SqlFieldType
  required?: boolean
  readOnly?: boolean
  /** Bật ô hiển thị & ô nhập liệu to rộng có xuống dòng >= 10 dòng */
  longText?: boolean
  /** Kiểu tô màu nhẹ cho ô dài */
  longBoxVariant?: 'default' | 'json' | 'answer'
  /** Số dòng tối thiểu trong textarea (mặc định 12 dòng >= 10 dòng) */
  rows?: number
  minWidth?: number
  placeholder?: string
  defaultValue?: any
  enumOptions?: EnumOption[]
  fk?: ForeignKeyConfig
  trueLabel?: string
  falseLabel?: string
}

export interface SqlFilterDef {
  key: string
  label: string
  options?: EnumOption[]
  fk?: ForeignKeyConfig
}

export interface SqlTableManagerProps {
  tableName: string
  title: string
  icon?: string
  description: string
  primaryKey?: string
  columns: SqlColumnDef[]
  filters?: SqlFilterDef[]
  defaultPageSize?: number
  /** Gán cứng giá trị mặc định cho một số cột khi thêm/sửa (vd loai_phan='chu_de') */
  fixedValues?: Record<string, any>
}

function resolveMediaUrl(url?: string | null): string {
  if (!url) return ''
  const str = String(url).trim()
  if (!str) return ''
  if (
    str.startsWith('http://') ||
    str.startsWith('https://') ||
    str.startsWith('blob:') ||
    str.startsWith('data:')
  ) {
    return str
  }
  return `${BASE_URL}${str.startsWith('/') ? '' : '/'}${str}`
}

function formatCellText(val: any, isJson?: boolean): string {
  if (val === null || val === undefined || val === '') return ''
  if (isJson) {
    if (typeof val === 'object') {
      try {
        return JSON.stringify(val, null, 2)
      } catch {
        return String(val)
      }
    }
    const str = String(val).trim()
    try {
      return JSON.stringify(JSON.parse(str), null, 2)
    } catch {
      return str
    }
  }
  if (typeof val === 'object') {
    try {
      return JSON.stringify(val, null, 2)
    } catch {
      return String(val)
    }
  }
  return String(val)
}

const EMPTY_FILTERS: SqlFilterDef[] = []
const EMPTY_FIXED: Record<string, any> = {}

async function parseJsonSafe(res: Response): Promise<any> {
  const text = await res.text()
  if (!text) return {}
  try {
    return JSON.parse(text)
  } catch {
    if (res.status === 404 && text.includes('Cannot ')) {
      throw new Error(
        'Backend cổng 5000 đang chạy code cũ chưa nạp route SQL mới. Vui lòng tắt terminal backend cũ và chạy lại: node backend/server.js'
      )
    }
    throw new Error(`Phản hồi không phải JSON hợp lệ (HTTP ${res.status})`)
  }
}

export default function SqlTableManager({
  tableName,
  title,
  icon = '🗄️',
  description,
  primaryKey = 'id',
  columns,
  filters,
  defaultPageSize = 10,
  fixedValues,
}: SqlTableManagerProps) {
  const filterList = filters ?? EMPTY_FILTERS
  const fixedObj = fixedValues ?? EMPTY_FIXED
  const fixedKey = JSON.stringify(fixedObj)

  const fkTablesKey = (() => {
    const s = new Set<string>()
    columns.forEach(c => {
      if (c.fk?.table) s.add(c.fk.table)
    })
    filterList.forEach(f => {
      if (f.fk?.table) s.add(f.fk.table)
    })
    return Array.from(s).sort().join(',')
  })()

  const [rows, setRows] = useState<Record<string, any>[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string>('')
  const [search, setSearch] = useState<string>('')
  const [filterValues, setFilterValues] = useState<Record<string, string>>({})
  const [fkDataMap, setFkDataMap] = useState<Record<string, Record<string, any>[]>>({})

  // Pagination
  const [page, setPage] = useState<number>(1)
  const [pageSize, setPageSize] = useState<number>(defaultPageSize)

  // Modals
  const [modalMode, setModalMode] = useState<'add' | 'edit' | 'detail' | null>(null)
  const [activeRow, setActiveRow] = useState<Record<string, any> | null>(null)
  const [formState, setFormState] = useState<Record<string, any>>({})
  const [saving, setSaving] = useState<boolean>(false)
  const [uploadingKey, setUploadingKey] = useState<string | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Record<string, any> | null>(null)

  // Toast
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null)
  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3200)
  }

  // Tải dữ liệu các bảng khóa ngoại (FK) – chỉ chạy khi danh sách tên bảng FK thay đổi
  const fetchForeignTables = useCallback(async () => {
    if (!fkTablesKey) {
      setFkDataMap({})
      return
    }
    const tblList = fkTablesKey.split(',').filter(Boolean)
    const entries: [string, Record<string, any>[]][] = await Promise.all(
      tblList.map(async (tbl): Promise<[string, Record<string, any>[]]> => {
        try {
          const res = await fetch(API_ENDPOINTS.SQL_TABLE(tbl))
          if (!res.ok) return [tbl, []]
          const data = await parseJsonSafe(res)
          return [tbl, Array.isArray(data) ? data : []]
        } catch {
          return [tbl, []]
        }
      })
    )
    const nextMap: Record<string, Record<string, any>[]> = {}
    entries.forEach(([tbl, list]) => {
      nextMap[tbl] = list
    })
    setFkDataMap(nextMap)
  }, [fkTablesKey])

  // Tải dữ liệu trực tiếp từ bảng SQL – chỉ phụ thuộc vào tên bảng & fixedKey chuỗi nguyên thủy
  const fetchTableRows = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const url = new URL(API_ENDPOINTS.SQL_TABLE(tableName))
      const parsedFixed = JSON.parse(fixedKey) as Record<string, any>
      Object.entries(parsedFixed).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== '') {
          url.searchParams.set(k, String(v))
        }
      })
      const res = await fetch(url.toString())
      const data = await parseJsonSafe(res)
      if (!res.ok) {
        throw new Error(data?.error || `HTTP ${res.status}`)
      }
      setRows(Array.isArray(data) ? data : [])
    } catch (err: any) {
      setError(
        err?.message ||
          `Không thể kết nối trực tiếp MySQL bảng "${tableName}". Hãy đảm bảo backend (node backend/server.js) đang chạy ở cổng 5000.`
      )
      setRows([])
    } finally {
      setLoading(false)
    }
  }, [tableName, fixedKey])

  // Reset bộ lọc khi chuyển sang bảng khác
  useEffect(() => {
    setSearch('')
    setFilterValues({})
    setPage(1)
  }, [tableName, fixedKey])

  useEffect(() => {
    fetchTableRows()
  }, [fetchTableRows])

  useEffect(() => {
    fetchForeignTables()
  }, [fetchForeignTables])

  const filterValuesKey = JSON.stringify(filterValues)
  useEffect(() => {
    setPage(1)
  }, [search, filterValuesKey, pageSize])

  // Tra cứu nhãn FK
  const getFkLabel = useCallback(
    (fk: ForeignKeyConfig | undefined, rawVal: any): string => {
      if (!fk || rawVal === null || rawVal === undefined || rawVal === '') return ''
      const list = fkDataMap[fk.table] || []
      const match = list.find(item => String(item[fk.valueKey]) === String(rawVal))
      return match ? fk.labelBuilder(match) : ''
    },
    [fkDataMap]
  )

  // Lọc dữ liệu
  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase()
    return rows.filter(row => {
      for (const [fKey, fVal] of Object.entries(filterValues)) {
        if (fVal !== '' && fVal !== 'all' && String(row[fKey] ?? '') !== String(fVal)) {
          return false
        }
      }
      if (!q) return true
      if (String(row[primaryKey] ?? '').toLowerCase().includes(q)) return true
      return columns.some(col => {
        if (col.type === 'boolean') {
          const active = Number(row[col.key]) === 1 || row[col.key] === true
          const boolLbl = (active ? col.trueLabel || 'Mở' : col.falseLabel || 'Đóng').toLowerCase()
          if (boolLbl.includes(q)) return true
        }
        const valStr = formatCellText(row[col.key], col.type === 'json').toLowerCase()
        if (valStr.includes(q)) return true
        if (col.fk) {
          const fkLbl = getFkLabel(col.fk, row[col.key]).toLowerCase()
          if (fkLbl.includes(q)) return true
        }
        return false
      })
    })
  }, [rows, search, filterValues, primaryKey, columns, getFkLabel])

  const totalPages = Math.max(1, Math.ceil(filteredRows.length / pageSize))
  const startIndex = (page - 1) * pageSize
  const pageRows = filteredRows.slice(startIndex, startIndex + pageSize)

  // Mở modal thêm mới
  const handleOpenAdd = () => {
    const initial: Record<string, any> = { ...fixedObj }
    columns.forEach(col => {
      if (col.readOnly) return
      if (initial[col.key] !== undefined) return
      if (col.defaultValue !== undefined) {
        initial[col.key] =
          col.type === 'json' && typeof col.defaultValue === 'object'
            ? JSON.stringify(col.defaultValue, null, 2)
            : col.defaultValue
      } else if (col.type === 'boolean') {
        initial[col.key] = 1
      } else if (col.type === 'enum' && col.enumOptions?.length) {
        initial[col.key] = col.enumOptions[0].value
      } else if (col.type === 'fk' && col.fk && col.required) {
        const list = (fkDataMap[col.fk.table] || []).filter(r =>
          col.fk?.filterRow ? col.fk.filterRow(r) : true
        )
        initial[col.key] = list[0]?.[col.fk.valueKey] ?? ''
      } else if (col.type === 'json') {
        initial[col.key] = col.required ? '{\n  \n}' : ''
      } else {
        initial[col.key] = ''
      }
    })
    setActiveRow(null)
    setFormState(initial)
    setModalMode('add')
  }

  // Mở modal sửa / xem chi tiết
  const prepareRowForForm = (row: Record<string, any>) => {
    const next: Record<string, any> = { [primaryKey]: row[primaryKey] }
    columns.forEach(col => {
      const v = row[col.key]
      if (col.type === 'json') {
        next[col.key] = v !== null && v !== undefined ? formatCellText(v, true) : ''
      } else if (v === null || v === undefined) {
        next[col.key] = ''
      } else {
        next[col.key] = v
      }
    })
    return { ...next, ...fixedObj }
  }

  const handleOpenEdit = (row: Record<string, any>) => {
    setActiveRow(row)
    setFormState(prepareRowForForm(row))
    setModalMode('edit')
  }

  const handleOpenDetail = (row: Record<string, any>) => {
    setActiveRow(row)
    setFormState(prepareRowForForm(row))
    setModalMode('detail')
  }

  // Upload file trực tiếp lên backend /uploads
  const handleUploadFile = async (colKey: string, file: File | null) => {
    if (!file) return
    setUploadingKey(colKey)
    try {
      const fd = new FormData()
      fd.append('file', file)
      const res = await fetch(`${BASE_URL}/api/upload-file`, {
        method: 'POST',
        body: fd,
      })
      const data = await parseJsonSafe(res)
      if (!res.ok) throw new Error(data?.error || 'Upload thất bại')
      setFormState(prev => ({ ...prev, [colKey]: data.url }))
      showToast('Đã tải file lên thành công!')
    } catch (err: any) {
      showToast(err?.message || 'Lỗi tải file lên', 'error')
    } finally {
      setUploadingKey(null)
    }
  }

  // Format JSON đẹp trong modal
  const handlePrettifyJson = (colKey: string) => {
    const raw = formState[colKey]
    if (!raw || !String(raw).trim()) return
    try {
      const parsed = JSON.parse(String(raw))
      setFormState(prev => ({ ...prev, [colKey]: JSON.stringify(parsed, null, 2) }))
      showToast('Đã định dạng JSON chuẩn đẹp!')
    } catch {
      showToast('Chuỗi JSON chưa đúng cú pháp, vui lòng kiểm tra dấu ngoặc/nháy kép!', 'error')
    }
  }

  // Lưu Thêm / Sửa xuống MySQL
  const handleSave = async () => {
    for (const col of columns) {
      if (col.readOnly) continue
      const val = formState[col.key]
      if (col.required && (val === undefined || val === null || String(val).trim() === '')) {
        showToast(`Vui lòng nhập trường bắt buộc: ${col.label} (${col.key})`, 'error')
        return
      }
      if (col.type === 'json' && val && String(val).trim() !== '') {
        try {
          JSON.parse(String(val))
        } catch {
          showToast(`Cột JSON "${col.label}" (${col.key}) chưa đúng định dạng JSON hợp lệ!`, 'error')
          return
        }
      }
    }

    const payload: Record<string, any> = { ...fixedObj }
    columns.forEach(col => {
      if (col.readOnly) return
      const raw = formState[col.key]
      if (raw === '' || raw === undefined || raw === null) {
        payload[col.key] =
          col.key === 'du_lieu_phuong_an'
            ? { mode: 'manual', text: '' }
            : col.type === 'json' && col.required
            ? {}
            : null
      } else if (col.type === 'number' || col.type === 'boolean') {
        payload[col.key] = Number(raw)
      } else if (col.type === 'json') {
        payload[col.key] = JSON.parse(String(raw))
      } else {
        payload[col.key] = raw
      }
    })

    setSaving(true)
    try {
      const isAdd = modalMode === 'add'
      const url = isAdd
        ? API_ENDPOINTS.SQL_TABLE(tableName)
        : `${API_ENDPOINTS.SQL_TABLE(tableName)}/${activeRow?.[primaryKey]}`

      const res = await fetch(url, {
        method: isAdd ? 'POST' : 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const data = await parseJsonSafe(res)
      if (!res.ok) throw new Error(data?.error || 'Lỗi lưu dữ liệu SQL')

      showToast(isAdd ? 'Đã thêm bản ghi vào MySQL!' : 'Đã cập nhật bản ghi MySQL!')
      setModalMode(null)
      await fetchTableRows()
    } catch (err: any) {
      showToast(err?.message || 'Lỗi thao tác SQL', 'error')
    } finally {
      setSaving(false)
    }
  }

  // Xóa bản ghi khỏi MySQL
  const handleConfirmDelete = async () => {
    if (!deleteTarget) return
    try {
      const pkVal = deleteTarget[primaryKey]
      const res = await fetch(`${API_ENDPOINTS.SQL_TABLE(tableName)}/${pkVal}`, {
        method: 'DELETE',
      })
      const data = await parseJsonSafe(res)
      if (!res.ok) throw new Error(data?.error || 'Không thể xóa bản ghi')
      showToast(`Đã xóa bản ghi #${pkVal} khỏi bảng ${tableName}!`)
      setDeleteTarget(null)
      await fetchTableRows()
    } catch (err: any) {
      showToast(err?.message || 'Lỗi xóa bản ghi SQL', 'error')
    }
  }

  // Render ô dữ liệu trên bảng
  const renderTableCell = (col: SqlColumnDef, row: Record<string, any>) => {
    const rawVal = row[col.key]
    const isLong =
      col.longText || col.type === 'textarea' || col.type === 'json'

    if (isLong) {
      if (col.key === 'du_lieu_phuong_an') {
        return (
          <div
            className="sql-long-cell-box is-json"
            style={col.minWidth ? { minWidth: Math.min(col.minWidth, 240) } : undefined}
          >
            {renderPhuongAnPreview(rawVal)}
          </div>
        )
      }
      const formatted = formatCellText(rawVal, col.type === 'json')
      const variantClass =
        col.longBoxVariant === 'json' || col.type === 'json'
          ? 'is-json'
          : col.longBoxVariant === 'answer'
          ? 'is-answer'
          : ''
      return (
        <div
          className={`sql-long-cell-box ${variantClass} ${!formatted ? 'is-empty' : ''}`}
          style={col.minWidth ? { minWidth: Math.min(col.minWidth, 240) } : undefined}
        >
          {formatted || '— Trống (NULL) —'}
        </div>
      )
    }

    if (col.type === 'image') {
      if (rawVal === null || rawVal === undefined || String(rawVal).trim() === '') {
        return (
          <span style={{ color: '#94a3b8', fontSize: 11.5, fontStyle: 'italic', whiteSpace: 'nowrap' }}>
            🖼️ Trống
          </span>
        )
      }
      const strVal = String(rawVal).trim()
      const src = resolveMediaUrl(strVal)
      const isEmojiOrShort = strVal.length <= 6 && !strVal.includes('/') && !strVal.startsWith('data:')
      if (isEmojiOrShort) {
        return <span style={{ fontSize: 22 }}>{strVal}</span>
      }
      return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          <img
            src={src}
            alt={col.label}
            style={{ width: 60, height: 50, objectFit: 'contain', borderRadius: 6, border: '1px solid #cbd5e1', background: '#f8fafc' }}
            onError={e => {
              ;(e.currentTarget as HTMLImageElement).style.display = 'none'
            }}
          />
          {!strVal.startsWith('data:') && (
            <code style={{ fontSize: 10.5, color: '#64748b', wordBreak: 'break-all', maxWidth: 140 }}>
              {strVal}
            </code>
          )}
        </div>
      )
    }

    if (col.type === 'audio') {
      if (rawVal === null || rawVal === undefined || String(rawVal).trim() === '') {
        return (
          <span style={{ color: '#94a3b8', fontSize: 11.5, fontStyle: 'italic', whiteSpace: 'nowrap' }}>
            🔇 Trống
          </span>
        )
      }
      const strVal = String(rawVal).trim()
      const src = resolveMediaUrl(strVal)
      return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <audio controls preload="none" src={src} style={{ height: 28, width: 150 }} />
          <code style={{ fontSize: 10.5, color: '#64748b', wordBreak: 'break-all', maxWidth: 155 }}>
            {strVal}
          </code>
        </div>
      )
    }

    if (rawVal === null || rawVal === undefined || rawVal === '') {
      return <span style={{ color: '#94a3b8' }}>—</span>
    }

    if (col.type === 'boolean') {
      const active = Number(rawVal) === 1 || rawVal === true
      return (
        <span className={`status-badge ${active ? 'status-active' : 'status-inactive'}`}>
          {active ? col.trueLabel || 'Mở' : col.falseLabel || 'Đóng'}
        </span>
      )
    }

    if (col.type === 'enum') {
      const opt = col.enumOptions?.find(o => String(o.value) === String(rawVal))
      return <span className="sql-enum-badge">{opt ? opt.label : String(rawVal)}</span>
    }

    if (col.type === 'fk' && col.fk) {
      const lbl = getFkLabel(col.fk, rawVal)
      return (
        <div className="sql-fk-box">
          <span className="sql-fk-id">#{String(rawVal)}</span>
          {lbl && <span className="sql-fk-label">{lbl}</span>}
        </div>
      )
    }

    if (col.type === 'video') {
      return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4, minWidth: 160 }}>
          <a
            href={resolveMediaUrl(String(rawVal))}
            target="_blank"
            rel="noreferrer"
            style={{ color: '#2563eb', fontWeight: 600, fontSize: 12.5 }}
          >
            🎬 Xem video
          </a>
          <code style={{ fontSize: 11, color: '#64748b', wordBreak: 'break-all', maxWidth: 200 }}>
            {String(rawVal)}
          </code>
        </div>
      )
    }

    if (col.type === 'datetime') {
      const text = String(rawVal).replace('T', ' ').replace('.000Z', '')
      return <span style={{ fontSize: 12.5, color: '#475569', whiteSpace: 'nowrap' }}>{text}</span>
    }

    return <span style={{ wordBreak: 'break-word' }}>{String(rawVal)}</span>
  }

  // Render trường nhập liệu trong Modal (Chi tiết / Thêm / Sửa)
  const renderFormField = (col: SqlColumnDef) => {
    const isReadOnly = modalMode === 'detail' || !!col.readOnly || fixedObj[col.key] !== undefined
    const val = formState[col.key] ?? ''
    const isLong = col.longText || col.type === 'textarea' || col.type === 'json'
    const rowCount = col.type === 'json' ? 5 : 3

    return (
      <div
        key={col.key}
        className={`sql-form-field ${col.type === 'json' ? 'full-width' : ''}`}
      >
        <div className="sql-form-label-row">
          <label className="sql-form-label">
            {col.label}
            <span className="sql-form-col-code">{col.key}</span>
            {col.required && !isReadOnly && (
              <span style={{ color: '#ef4444', marginLeft: 4 }}>*</span>
            )}
          </label>
          {col.type === 'json' && col.key !== 'du_lieu_phuong_an' && !isReadOnly && (
            <button
              type="button"
              className="sql-btn"
              style={{ padding: '3px 10px', fontSize: 12 }}
              onClick={() => handlePrettifyJson(col.key)}
            >
              ✨ Định dạng JSON đẹp
            </button>
          )}
        </div>

        {col.key === 'du_lieu_phuong_an' ? (
          <SqlPhuongAnField
            key={`${modalMode}-${activeRow?.[primaryKey] ?? 'new'}`}
            initialRaw={val}
            disabled={isReadOnly}
            onChangeJson={jsonStr => setFormState(prev => ({ ...prev, [col.key]: jsonStr }))}
          />
        ) : isLong ? (
          <textarea
            rows={rowCount}
            className={`sql-textarea-large ${col.type === 'json' ? 'is-json-input' : ''}`}
            value={val}
            disabled={isReadOnly}
            placeholder={
              col.placeholder ||
              (col.type === 'json'
                ? 'Nhập dữ liệu JSON (ít nhất 10 dòng hiển thị rộng rãi)...'
                : `Nhập ${col.label.toLowerCase()}...`)
            }
            onChange={e => setFormState(prev => ({ ...prev, [col.key]: e.target.value }))}
          />
        ) : col.type === 'boolean' ? (
          <select
            className="sql-select"
            value={val === '' ? 1 : Number(val)}
            disabled={isReadOnly}
            onChange={e => setFormState(prev => ({ ...prev, [col.key]: Number(e.target.value) }))}
          >
            <option value={1}>{col.trueLabel || 'Mở'}</option>
            <option value={0}>{col.falseLabel || 'Đóng'}</option>
          </select>
        ) : col.type === 'enum' && col.enumOptions ? (
          <select
            className="sql-select"
            value={val}
            disabled={isReadOnly}
            onChange={e => setFormState(prev => ({ ...prev, [col.key]: e.target.value }))}
          >
            {!col.required && <option value="">-- Để trống (NULL) --</option>}
            {col.enumOptions.map(opt => (
              <option key={String(opt.value)} value={opt.value}>
                {opt.label} ({opt.value})
              </option>
            ))}
          </select>
        ) : col.type === 'fk' && col.fk ? (
          <select
            className="sql-select"
            value={val}
            disabled={isReadOnly}
            onChange={e => setFormState(prev => ({ ...prev, [col.key]: e.target.value }))}
          >
            <option value="">{col.required ? '-- Chọn bản ghi liên kết --' : '-- Không chọn (NULL) --'}</option>
            {(fkDataMap[col.fk.table] || [])
              .filter(r => (col.fk?.filterRow ? col.fk.filterRow(r) : true))
              .map(r => {
                const optionVal = r[col.fk!.valueKey]
                return (
                  <option key={String(optionVal)} value={optionVal}>
                    [#{optionVal}] {col.fk!.labelBuilder(r)}
                  </option>
                )
              })}
          </select>
        ) : col.type === 'image' || col.type === 'audio' || col.type === 'video' ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', gap: 8 }}>
              <input
                type="text"
                className="sql-input"
                value={val}
                disabled={isReadOnly}
                placeholder={col.placeholder || '/uploads/... hoặc https://...'}
                onChange={e => setFormState(prev => ({ ...prev, [col.key]: e.target.value }))}
              />
              {!isReadOnly && (
                <label className="sql-btn" style={{ cursor: 'pointer', margin: 0 }}>
                  {uploadingKey === col.key ? '⏳ Đang tải...' : '📁 Tải file'}
                  <input
                    type="file"
                    accept={
                      col.type === 'image'
                        ? 'image/*'
                        : col.type === 'audio'
                        ? 'audio/*'
                        : 'video/*'
                    }
                    style={{ display: 'none' }}
                    onChange={e => handleUploadFile(col.key, e.target.files?.[0] || null)}
                  />
                </label>
              )}
            </div>
            {val && col.type === 'image' && (String(val).includes('/') || String(val).startsWith('data:')) && (
              <img
                src={resolveMediaUrl(String(val))}
                alt="Preview"
                style={{ maxHeight: 120, maxWidth: 200, objectFit: 'contain', borderRadius: 8, border: '1px solid #cbd5e1' }}
              />
            )}
            {val && col.type === 'audio' && (
              <audio controls src={resolveMediaUrl(String(val))} style={{ height: 34 }} />
            )}
          </div>
        ) : (
          <input
            type={col.type === 'number' ? 'number' : 'text'}
            className="sql-input"
            value={val}
            disabled={isReadOnly}
            placeholder={col.placeholder || (col.readOnly ? 'Tự động tạo bởi MySQL' : '')}
            onChange={e => setFormState(prev => ({ ...prev, [col.key]: e.target.value }))}
          />
        )}
      </div>
    )
  }

  return (
    <div className="sql-mgr-page">
      {/* ── Header ── */}
      <div className="sql-mgr-header">
        <div>
          <div className="sql-mgr-title-row">
            <h1 className="sql-mgr-title">
              {icon} {title}
            </h1>
            <span className="sql-mgr-table-tag">SQL: {tableName}</span>
            {loading ? (
              <span className="sql-mgr-status-pill loading">🔄 Đang truy vấn MySQL...</span>
            ) : error ? (
              <span className="sql-mgr-status-pill error">⚠️ Mất kết nối SQL</span>
            ) : (
              <span className="sql-mgr-status-pill connected">🟢 Kết nối trực tiếp MySQL</span>
            )}
          </div>
          <p className="sql-mgr-desc">{description}</p>
        </div>

        <div className="sql-mgr-header-actions">
          <button className="sql-btn" onClick={fetchTableRows} disabled={loading}>
            🔄 Làm mới SQL
          </button>
          <button className="sql-btn sql-btn-primary" onClick={handleOpenAdd}>
            ➕ Thêm bản ghi mới
          </button>
        </div>
      </div>

      {/* ── Toolbar: Search + Filters ── */}
      <div className="sql-mgr-toolbar">
        <input
          type="text"
          className="sql-mgr-search"
          placeholder={`🔍 Tìm kiếm trực tiếp trên bảng ${tableName}...`}
          value={search}
          onChange={e => setSearch(e.target.value)}
        />

        {filterList.map(f => {
          const fkRows = f.fk
            ? (fkDataMap[f.fk.table] || []).filter(r =>
                f.fk?.filterRow ? f.fk.filterRow(r) : true
              )
            : []
          return (
            <select
              key={f.key}
              className="sql-mgr-select"
              value={filterValues[f.key] || 'all'}
              onChange={e =>
                setFilterValues(prev => ({ ...prev, [f.key]: e.target.value }))
              }
            >
              <option value="all">-- {f.label}: Tất cả --</option>
              {f.options?.map(opt => (
                <option key={String(opt.value)} value={String(opt.value)}>
                  {opt.label}
                </option>
              ))}
              {f.fk &&
                fkRows.map(r => {
                  const v = r[f.fk!.valueKey]
                  return (
                    <option key={String(v)} value={String(v)}>
                      [#{v}] {f.fk!.labelBuilder(r)}
                    </option>
                  )
                })}
            </select>
          )
        })}

        <select
          className="sql-mgr-select"
          value={pageSize}
          onChange={e => setPageSize(Number(e.target.value))}
          title="Số dòng mỗi trang"
        >
          <option value={5}>5 dòng / trang</option>
          <option value={10}>10 dòng / trang</option>
          <option value={20}>20 dòng / trang</option>
          <option value={50}>50 dòng / trang</option>
        </select>

        <span className="sql-mgr-count">{filteredRows.length} bản ghi</span>
      </div>

      {/* ── Error Banner ── */}
      {error && (
        <div className="sql-mgr-error">
          <span>⚠️ {error}</span>
          <button className="sql-btn" onClick={fetchTableRows}>
            Thử kết nối lại
          </button>
        </div>
      )}

      {/* ── Main Data Table ── */}
      <div className="sql-mgr-table-card">
        <div className="sql-mgr-table-scroll">
          <table className="sql-mgr-table">
            <thead>
              <tr>
                <th style={{ width: 76 }}>
                  STT
                  <span className="sql-col-sub">{primaryKey}</span>
                </th>
                {columns.map(col => (
                  <th
                    key={col.key}
                    style={col.minWidth ? { minWidth: Math.min(col.minWidth, 240) } : undefined}
                  >
                    {col.label}
                    <span className="sql-col-sub">
                      {col.key}
                      {col.sqlType ? ` (${col.sqlType})` : ''}
                    </span>
                  </th>
                ))}
                <th style={{ width: 126, textAlign: 'center' }}>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={columns.length + 2} style={{ textAlign: 'center', padding: 44, color: '#64748b' }}>
                    ⏳ Đang tải dữ liệu trực tiếp từ bảng <strong>{tableName}</strong>...
                  </td>
                </tr>
              ) : pageRows.length === 0 ? (
                <tr>
                  <td colSpan={columns.length + 2} style={{ textAlign: 'center', padding: 48, color: '#64748b' }}>
                    <div style={{ fontSize: 38, marginBottom: 8 }}>📭</div>
                    <div style={{ fontWeight: 700, fontSize: 15, color: '#334155' }}>
                      Chưa có bản ghi nào phù hợp trong bảng <code>{tableName}</code>
                    </div>
                    <button
                      className="sql-btn sql-btn-primary"
                      style={{ marginTop: 14 }}
                      onClick={handleOpenAdd}
                    >
                      ➕ Thêm bản ghi đầu tiên
                    </button>
                  </td>
                </tr>
              ) : (
                pageRows.map(row => {
                  const pkVal = row[primaryKey]
                  return (
                    <tr key={String(pkVal)}>
                      <td>
                        <span className="sql-pk-badge">#{pkVal}</span>
                      </td>
                      {columns.map(col => (
                        <td key={col.key}>{renderTableCell(col, row)}</td>
                      ))}
                      <td>
                        <div className="sql-row-actions">
                          <button
                            className="sql-action-icon view"
                            title="Xem chi tiết đầy đủ"
                            onClick={() => handleOpenDetail(row)}
                          >
                            👁️
                          </button>
                          <button
                            className="sql-action-icon edit"
                            title="Chỉnh sửa trực tiếp SQL"
                            onClick={() => handleOpenEdit(row)}
                          >
                            ✏️
                          </button>
                          <button
                            className="sql-action-icon delete"
                            title="Xóa bản ghi SQL"
                            onClick={() => setDeleteTarget(row)}
                          >
                            🗑️
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>

        {/* ── Pagination ── */}
        {!loading && filteredRows.length > 0 && (
          <div className="pagination" style={{ padding: '14px 20px' }}>
            <div className="pagination-info">
              Hiển thị {startIndex + 1}–{Math.min(startIndex + pageSize, filteredRows.length)} /{' '}
              <strong>{filteredRows.length}</strong> bản ghi (Bảng <code>{tableName}</code>)
            </div>
            <div className="pagination-controls">
              <button
                className="page-btn"
                disabled={page <= 1}
                onClick={() => setPage(1)}
                title="Trang đầu"
              >
                «
              </button>
              <button
                className="page-btn"
                disabled={page <= 1}
                onClick={() => setPage(p => Math.max(1, p - 1))}
                title="Trang trước"
              >
                ‹
              </button>
              <span style={{ padding: '0 12px', fontSize: 13, fontWeight: 700, color: '#1e293b' }}>
                Trang {page} / {totalPages}
              </span>
              <button
                className="page-btn"
                disabled={page >= totalPages}
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                title="Trang sau"
              >
                ›
              </button>
              <button
                className="page-btn"
                disabled={page >= totalPages}
                onClick={() => setPage(totalPages)}
                title="Trang cuối"
              >
                »
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ── Modal Thêm / Sửa / Chi Tiết ── */}
      {modalMode && (
        <div className="sql-modal-overlay" onClick={() => setModalMode(null)}>
          <div className="sql-modal" onClick={e => e.stopPropagation()}>
            <div className="sql-modal-header">
              <h3>
                {modalMode === 'add'
                  ? `➕ Thêm bản ghi mới – Bảng ${tableName}`
                  : modalMode === 'edit'
                  ? `✏️ Chỉnh sửa bản ghi #${activeRow?.[primaryKey]} – Bảng ${tableName}`
                  : `👁️ Chi tiết bản ghi #${activeRow?.[primaryKey]} – Bảng ${tableName}`}
              </h3>
              <button className="sql-modal-close" onClick={() => setModalMode(null)}>
                ✕
              </button>
            </div>

            <div className="sql-modal-body">
              <div className="sql-form-grid">
                {modalMode !== 'add' && (
                  <div className="sql-form-field">
                    <label className="sql-form-label">
                      STT
                      <span className="sql-form-col-code">{primaryKey}</span>
                    </label>
                    <input
                      type="text"
                      className="sql-input"
                      value={activeRow?.[primaryKey] ?? ''}
                      disabled
                    />
                  </div>
                )}
                {columns.map(col => renderFormField(col))}
              </div>
            </div>

            <div className="sql-modal-footer">
              <button className="sql-btn" onClick={() => setModalMode(null)}>
                {modalMode === 'detail' ? 'Đóng' : 'Hủy bỏ'}
              </button>
              {modalMode === 'detail' && activeRow && (
                <button
                  className="sql-btn sql-btn-primary"
                  onClick={() => handleOpenEdit(activeRow)}
                >
                  ✏️ Chuyển sang Chỉnh sửa
                </button>
              )}
              {modalMode !== 'detail' && (
                <button
                  className="sql-btn sql-btn-primary"
                  onClick={handleSave}
                  disabled={saving}
                >
                  {saving
                    ? '⏳ Đang lưu SQL...'
                    : modalMode === 'add'
                    ? '➕ Lưu vào MySQL'
                    : '💾 Cập nhật MySQL'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── Modal Xác nhận Xóa ── */}
      {deleteTarget && (
        <div className="sql-modal-overlay" onClick={() => setDeleteTarget(null)}>
          <div className="sql-modal confirm-modal" onClick={e => e.stopPropagation()}>
            <div className="sql-modal-header">
              <h3 style={{ color: '#dc2626' }}>🗑️ Xác nhận xóa bản ghi SQL</h3>
              <button className="sql-modal-close" onClick={() => setDeleteTarget(null)}>
                ✕
              </button>
            </div>
            <div className="sql-modal-body">
              <p style={{ margin: 0, fontSize: 14.5, lineHeight: 1.65, color: '#1e293b' }}>
                Bạn có chắc chắn muốn xóa vĩnh viễn bản ghi{' '}
                <strong>#{deleteTarget[primaryKey]}</strong> khỏi bảng{' '}
                <code>{tableName}</code> trong MySQL không? Hành động này không thể hoàn tác.
              </p>
            </div>
            <div className="sql-modal-footer">
              <button className="sql-btn" onClick={() => setDeleteTarget(null)}>
                Hủy
              </button>
              <button className="sql-btn sql-btn-danger" onClick={handleConfirmDelete}>
                🗑️ Xóa khỏi MySQL
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Toast ── */}
      {toast && (
        <div className={`sql-toast ${toast.type}`}>
          {toast.type === 'success' ? '✅' : '❌'} {toast.msg}
        </div>
      )}
    </div>
  )
}
