import React, { useState } from 'react'
import BASE_URL from '../config/apiConfig'

export type PhuongAnMode = 'manual' | 'abcd' | 'abcd_image'

export interface PhuongAnOptionItem {
  key: string
  text: string
  image?: string
}

export interface PhuongAnEditorState {
  mode: PhuongAnMode
  manualText: string
  options: PhuongAnOptionItem[]
}

export function resolveOptionMediaUrl(url?: string | null): string {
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

export function makeDefaultOptions(): PhuongAnOptionItem[] {
  return [
    { key: 'A', text: '', image: '' },
    { key: 'B', text: '', image: '' },
    { key: 'C', text: '', image: '' },
    { key: 'D', text: '', image: '' },
  ]
}

function reindexOptions(list: PhuongAnOptionItem[]): PhuongAnOptionItem[] {
  return list.map((item, idx) => ({
    ...item,
    key: String.fromCharCode(65 + idx),
  }))
}

/**
 * Tự động nhận diện dữ liệu du_lieu_phuong_an từ MySQL / câu hỏi có sẵn
 * để mở đúng chế độ (1: Điền tay, 2: A/B/C/D, 3: A/B/C/D kèm hình ảnh)
 */
export function parsePhuongAnToState(raw: any): PhuongAnEditorState {
  const defaultOpts = makeDefaultOptions()

  if (raw === null || raw === undefined || raw === '') {
    return { mode: 'manual', manualText: '', options: defaultOpts }
  }

  let parsed = raw
  if (typeof raw === 'string') {
    const trimmed = raw.trim()
    if (!trimmed) {
      return { mode: 'manual', manualText: '', options: defaultOpts }
    }
    try {
      parsed = JSON.parse(trimmed)
    } catch {
      // Kiểm tra nếu chuỗi dạng "A. ... \n B. ..."
      const lines = trimmed.split(/\r?\n|\s+\|\s+/).map(s => s.trim()).filter(Boolean)
      const matched = lines.every(l => /^[A-Z]\.\s+/.test(l))
      if (matched && lines.length >= 2) {
        const opts = lines.map((l, idx) => ({
          key: String.fromCharCode(65 + idx),
          text: l.replace(/^[A-Z]\.\s+/, '').trim(),
          image: '',
        }))
        return { mode: 'abcd', manualText: trimmed, options: reindexOptions(opts) }
      }
      return { mode: 'manual', manualText: trimmed, options: defaultOpts }
    }
  }

  if (Array.isArray(parsed)) {
    const hasImg = parsed.some(o => o && (o.image || o.src || o.hinh_anh))
    const opts = parsed.map((o, idx) => ({
      key: o?.key ? String(o.key).toUpperCase() : String.fromCharCode(65 + idx),
      text: String(o?.text ?? o?.label ?? ''),
      image: String(o?.image ?? o?.src ?? o?.hinh_anh ?? ''),
    }))
    return {
      mode: hasImg ? 'abcd_image' : 'abcd',
      manualText: '',
      options: opts.length > 0 ? reindexOptions(opts) : defaultOpts,
    }
  }

  if (parsed && typeof parsed === 'object') {
    // Trường hợp lưu rõ mode: 'manual'
    if (parsed.mode === 'manual') {
      return {
        mode: 'manual',
        manualText: typeof parsed.text === 'string' ? parsed.text : JSON.stringify(parsed, null, 2),
        options: defaultOpts,
      }
    }

    // Trường hợp lưu rõ mode: 'abcd_image' hoặc có mảng options kèm image
    if (parsed.mode === 'abcd_image' || (Array.isArray(parsed.options) && parsed.options.some((o: any) => o?.image || o?.src))) {
      const arr = Array.isArray(parsed.options) ? parsed.options : []
      const opts = arr.map((o: any, idx: number) => ({
        key: o?.key ? String(o.key).toUpperCase() : String.fromCharCode(65 + idx),
        text: String(o?.text ?? o?.label ?? ''),
        image: String(o?.image ?? o?.src ?? ''),
      }))
      return {
        mode: 'abcd_image',
        manualText: '',
        options: opts.length > 0 ? reindexOptions(opts) : defaultOpts,
      }
    }

    // Trường hợp dữ liệu cũ có mảng images: [{ id: 'a', src: '...', label: '...' }]
    if (Array.isArray(parsed.images) && parsed.images.length > 0) {
      const opts = parsed.images.map((img: any, idx: number) => ({
        key: img?.id ? String(img.id).toUpperCase() : String.fromCharCode(65 + idx),
        text: String(img?.label ?? img?.text ?? ''),
        image: String(img?.src ?? img?.image ?? ''),
      }))
      return {
        mode: 'abcd_image',
        manualText: '',
        options: reindexOptions(opts),
      }
    }

    // Trường hợp có mảng options chữ: { options: [{ key: 'A', text: '...' }] }
    if (Array.isArray(parsed.options) && parsed.options.length > 0) {
      const opts = parsed.options.map((o: any, idx: number) => ({
        key: o?.key ? String(o.key).toUpperCase() : String.fromCharCode(65 + idx),
        text: String(o?.text ?? ''),
        image: String(o?.image ?? ''),
      }))
      return {
        mode: 'abcd',
        manualText: '',
        options: reindexOptions(opts),
      }
    }

    // Trường hợp object dạng { A: '...', B: '...', C: '...', D: '...' }
    const keys = Object.keys(parsed)
    const isLetterKeys = keys.length > 0 && keys.every(k => /^[A-Z]$/i.test(k))
    if (isLetterKeys) {
      const hasObjImg = keys.some(k => typeof parsed[k] === 'object' && parsed[k] !== null && (parsed[k].image || parsed[k].src))
      const opts = keys.sort().map((k, idx) => {
        const v = parsed[k]
        if (typeof v === 'object' && v !== null) {
          return {
            key: String.fromCharCode(65 + idx),
            text: String(v.text ?? v.label ?? ''),
            image: String(v.image ?? v.src ?? ''),
          }
        }
        return {
          key: String.fromCharCode(65 + idx),
          text: String(v ?? ''),
          image: '',
        }
      })
      return {
        mode: hasObjImg ? 'abcd_image' : 'abcd',
        manualText: '',
        options: opts.length > 0 ? opts : defaultOpts,
      }
    }

    // Trường hợp { text: '...' }
    if (typeof parsed.text === 'string') {
      return {
        mode: 'manual',
        manualText: parsed.text,
        options: defaultOpts,
      }
    }

    // Chuyển dữ liệu JSON cũ (sentence, lines, words, bank, letters...) sang văn bản thuần dễ sửa/xóa cho ô Điền tay
    if (typeof parsed.sentence === 'string' && parsed.sentence.trim() !== '') {
      return {
        mode: 'manual',
        manualText: parsed.sentence,
        options: defaultOpts,
      }
    }

    if (Array.isArray(parsed.lines) && parsed.lines.length > 0) {
      const linesText = parsed.lines
        .map((l: any) => (l && l.speaker ? `${l.speaker}: ${l.text ?? ''}` : String(l?.text ?? l ?? '')))
        .filter(Boolean)
        .join('\n')
      return {
        mode: 'manual',
        manualText: linesText,
        options: defaultOpts,
      }
    }

    if (Array.isArray(parsed.words) && parsed.words.length > 0) {
      return {
        mode: 'manual',
        manualText: parsed.words.join(' / '),
        options: defaultOpts,
      }
    }

    if (Array.isArray(parsed.bank) && parsed.bank.length > 0) {
      return {
        mode: 'manual',
        manualText: parsed.bank.join(', '),
        options: defaultOpts,
      }
    }

    if (Array.isArray(parsed.letters) && parsed.letters.length > 0) {
      return {
        mode: 'manual',
        manualText: parsed.letters.join(', '),
        options: defaultOpts,
      }
    }

    // Nếu chỉ là object rỗng { bank: [], letters: [], words: [], options: [], images: [] } -> để ô Điền tay trống sạch
    return {
      mode: 'manual',
      manualText: '',
      options: defaultOpts,
    }
  }

  return { mode: 'manual', manualText: String(raw), options: defaultOpts }
}

/**
 * Chuyển state từ bộ chọn 3 chế độ thành JSON chuẩn lưu xuống cột du_lieu_phuong_an (MySQL)
 */
export function serializePhuongAnState(state: PhuongAnEditorState): any {
  if (state.mode === 'manual') {
    return { mode: 'manual', text: state.manualText.trim() }
  }

  if (state.mode === 'abcd') {
    const out: Record<string, string> = {}
    reindexOptions(state.options).forEach(opt => {
      out[opt.key] = opt.text.trim()
    })
    return out
  }

  // mode === 'abcd_image'
  return {
    mode: 'abcd_image',
    options: reindexOptions(state.options).map(opt => ({
      key: opt.key,
      text: opt.text.trim(),
      image: (opt.image || '').trim(),
    })),
  }
}

/**
 * Hiển thị gọn đẹp dữ liệu phương án trong ô Bảng / Modal Chi tiết (hỗ trợ cả ảnh từng phương án)
 */
export function renderPhuongAnPreview(raw: any): React.ReactNode {
  if (raw === null || raw === undefined || raw === '') {
    return <span style={{ color: '#94a3b8', fontStyle: 'italic' }}>— Điền tay / Không có phương án —</span>
  }

  const parsedState = parsePhuongAnToState(raw)

  if (parsedState.mode === 'abcd_image') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
        {parsedState.options.map(opt => (
          <div
            key={opt.key}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 7,
              background: '#ffffff',
              border: '1px solid #bae6fd',
              borderRadius: 6,
              padding: '3px 7px',
            }}
          >
            <span
              style={{
                fontWeight: 800,
                fontSize: 11,
                color: '#0369a1',
                background: '#e0f2fe',
                borderRadius: 4,
                padding: '1px 5px',
                flexShrink: 0,
              }}
            >
              {opt.key}
            </span>
            {opt.image && (
              <img
                src={resolveOptionMediaUrl(opt.image)}
                alt={opt.key}
                style={{
                  width: 34,
                  height: 28,
                  objectFit: 'contain',
                  borderRadius: 4,
                  border: '1px solid #cbd5e1',
                  background: '#f8fafc',
                  flexShrink: 0,
                }}
                onError={e => {
                  ;(e.currentTarget as HTMLImageElement).style.display = 'none'
                }}
              />
            )}
            <span style={{ fontSize: 12, color: '#0c4a6e', wordBreak: 'break-word' }}>
              {opt.text || <em style={{ color: '#94a3b8' }}>(Ảnh {opt.key})</em>}
            </span>
          </div>
        ))}
      </div>
    )
  }

  if (parsedState.mode === 'abcd') {
    const nonEmpty = parsedState.options.filter(o => o.text.trim() !== '')
    if (nonEmpty.length === 0) {
      return <span style={{ color: '#94a3b8', fontStyle: 'italic' }}>— Chưa nhập nội dung phương án —</span>
    }
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        {parsedState.options.map(opt => (
          <div key={opt.key} style={{ fontSize: 12.5, color: '#0c4a6e' }}>
            <strong>{opt.key}.</strong> {opt.text}
          </div>
        ))}
      </div>
    )
  }

  // mode === 'manual'
  if (!parsedState.manualText.trim()) {
    return <span style={{ color: '#94a3b8', fontStyle: 'italic' }}>✍️ Điền tay</span>
  }
  return <div style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>{parsedState.manualText}</div>
}

interface PhuongAnMenuInputProps {
  value: PhuongAnEditorState
  onChange: (next: PhuongAnEditorState) => void
  disabled?: boolean
}

export default function PhuongAnMenuInput({
  value,
  onChange,
  disabled = false,
}: PhuongAnMenuInputProps) {
  const [uploadingIdx, setUploadingIdx] = useState<number | null>(null)

  const handleModeChange = (nextMode: PhuongAnMode) => {
    const ensuredOptions =
      value.options && value.options.length > 0 ? reindexOptions(value.options) : makeDefaultOptions()
    onChange({
      ...value,
      mode: nextMode,
      options: ensuredOptions,
    })
  }

  const handleOptionTextChange = (idx: number, text: string) => {
    const nextOpts = value.options.map((item, i) => (i === idx ? { ...item, text } : item))
    onChange({ ...value, options: nextOpts })
  }

  const handleOptionImageChange = (idx: number, image: string) => {
    const nextOpts = value.options.map((item, i) => (i === idx ? { ...item, image } : item))
    onChange({ ...value, options: nextOpts })
  }

  const handleAddOption = () => {
    const nextKey = String.fromCharCode(65 + value.options.length)
    onChange({
      ...value,
      options: [...value.options, { key: nextKey, text: '', image: '' }],
    })
  }

  const handleRemoveOption = (idx: number) => {
    if (value.options.length <= 1) return
    const filtered = value.options.filter((_, i) => i !== idx)
    onChange({
      ...value,
      options: reindexOptions(filtered),
    })
  }

  const handleUploadOptionImage = async (idx: number, file: File | null) => {
    if (!file) return
    setUploadingIdx(idx)
    try {
      const fd = new FormData()
      fd.append('file', file)
      const res = await fetch(`${BASE_URL}/api/upload-file`, {
        method: 'POST',
        body: fd,
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data?.error || 'Lỗi tải ảnh')
      handleOptionImageChange(idx, data.url)
    } catch (err: any) {
      alert(err?.message || 'Không thể tải ảnh phương án lên máy chủ!')
    } finally {
      setUploadingIdx(null)
    }
  }

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 8,
        background: '#f8fafc',
        border: '1px solid #cbd5e1',
        borderRadius: 10,
        padding: '10px 12px',
      }}
    >
      {/* Menu chọn 1 trong 3 kiểu ngữ liệu phương án */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
        <span style={{ fontSize: 12, fontWeight: 700, color: '#334155' }}>
          Kiểu ngữ liệu phương án:
        </span>
        <select
          value={value.mode}
          disabled={disabled}
          onChange={e => handleModeChange(e.target.value as PhuongAnMode)}
          style={{
            flex: 1,
            minWidth: 220,
            padding: '6px 10px',
            borderRadius: 8,
            border: '1.5px solid #3b82f6',
            background: '#ffffff',
            color: '#0f172a',
            fontSize: 13,
            fontWeight: 600,
            cursor: disabled ? 'default' : 'pointer',
          }}
        >
          <option value="manual">1. Điền tay (Tự gõ câu trả lời / văn bản)</option>
          <option value="abcd">2. A/B/C/D (Trắc nghiệm chữ – có Thêm phương án)</option>
          <option value="abcd_image">3. A/B/C/D kèm hình ảnh (Mỗi phương án kèm hình ảnh)</option>
        </select>
      </div>

      {/* 1. CHẾ ĐỘ ĐIỀN TAY */}
      {value.mode === 'manual' && (
        <textarea
          rows={3}
          disabled={disabled}
          value={value.manualText}
          onChange={e => onChange({ ...value, manualText: e.target.value })}
          placeholder="Nhập ngữ liệu điền tay (hoặc để trống nếu học viên tự gõ câu trả lời)..."
          style={{
            width: '100%',
            padding: '8px 10px',
            borderRadius: 8,
            border: '1px solid #cbd5e1',
            background: disabled ? '#f1f5f9' : '#ffffff',
            fontSize: 13,
            lineHeight: 1.5,
            resize: 'vertical',
            fontFamily: 'inherit',
          }}
        />
      )}

      {/* 2. CHẾ ĐỘ A/B/C/D */}
      {value.mode === 'abcd' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            {value.options.map((opt, idx) => (
              <div
                key={opt.key}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  background: '#ffffff',
                  border: '1px solid #dbeafe',
                  borderRadius: 8,
                  padding: '5px 8px',
                }}
              >
                <span
                  style={{
                    width: 24,
                    height: 24,
                    borderRadius: 6,
                    background: '#eff6ff',
                    border: '1px solid #93c5fd',
                    color: '#1d4ed8',
                    fontWeight: 800,
                    fontSize: 12,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  {opt.key}
                </span>
                <input
                  type="text"
                  disabled={disabled}
                  value={opt.text}
                  onChange={e => handleOptionTextChange(idx, e.target.value)}
                  placeholder={`Nội dung phương án ${opt.key}...`}
                  style={{
                    flex: 1,
                    minWidth: 0,
                    border: 'none',
                    outline: 'none',
                    fontSize: 13,
                    background: 'transparent',
                    color: '#0f172a',
                  }}
                />
                {!disabled && value.options.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveOption(idx)}
                    title={`Xóa phương án ${opt.key}`}
                    style={{
                      border: 'none',
                      background: 'transparent',
                      color: '#ef4444',
                      cursor: 'pointer',
                      fontSize: 13,
                      padding: '0 4px',
                      lineHeight: 1,
                    }}
                  >
                    ✕
                  </button>
                )}
              </div>
            ))}
          </div>

          {!disabled && (
            <div>
              <button
                type="button"
                onClick={handleAddOption}
                style={{
                  padding: '5px 12px',
                  borderRadius: 7,
                  border: '1px dashed #2563eb',
                  background: '#eff6ff',
                  color: '#1d4ed8',
                  fontSize: 12.5,
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                ＋ Thêm phương án ({String.fromCharCode(65 + value.options.length)})
              </button>
            </div>
          )}
        </div>
      )}

      {/* 3. CHẾ ĐỘ A/B/C/D KÈM HÌNH ẢNH */}
      {value.mode === 'abcd_image' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {value.options.map((opt, idx) => (
            <div
              key={opt.key}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                flexWrap: 'wrap',
                background: '#ffffff',
                border: '1px solid #bae6fd',
                borderRadius: 8,
                padding: '6px 8px',
              }}
            >
              <span
                style={{
                  width: 26,
                  height: 26,
                  borderRadius: 6,
                  background: '#e0f2fe',
                  border: '1px solid #7dd3fc',
                  color: '#0369a1',
                  fontWeight: 800,
                  fontSize: 12,
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                {opt.key}
              </span>

              <input
                type="text"
                disabled={disabled}
                value={opt.text}
                onChange={e => handleOptionTextChange(idx, e.target.value)}
                placeholder={`Nội dung / nhãn ${opt.key}...`}
                style={{
                  flex: '1 1 150px',
                  minWidth: 120,
                  padding: '5px 8px',
                  borderRadius: 6,
                  border: '1px solid #cbd5e1',
                  fontSize: 12.5,
                  background: disabled ? '#f1f5f9' : '#ffffff',
                }}
              />

              <input
                type="text"
                disabled={disabled}
                value={opt.image || ''}
                onChange={e => handleOptionImageChange(idx, e.target.value)}
                placeholder={`Link hình ảnh ${opt.key} (/uploads/... hoặc https://...)`}
                style={{
                  flex: '1 1 170px',
                  minWidth: 130,
                  padding: '5px 8px',
                  borderRadius: 6,
                  border: '1px solid #cbd5e1',
                  fontSize: 12,
                  background: disabled ? '#f1f5f9' : '#ffffff',
                }}
              />

              {!disabled && (
                <label
                  style={{
                    padding: '5px 9px',
                    borderRadius: 6,
                    border: '1px solid #cbd5e1',
                    background: '#f8fafc',
                    fontSize: 12,
                    fontWeight: 600,
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    margin: 0,
                  }}
                >
                  {uploadingIdx === idx ? '⏳...' : '📁 Ảnh'}
                  <input
                    type="file"
                    accept="image/*"
                    style={{ display: 'none' }}
                    onChange={e => handleUploadOptionImage(idx, e.target.files?.[0] || null)}
                  />
                </label>
              )}

              {opt.image && (
                <img
                  src={resolveOptionMediaUrl(opt.image)}
                  alt={`Ảnh ${opt.key}`}
                  style={{
                    width: 34,
                    height: 30,
                    objectFit: 'contain',
                    borderRadius: 5,
                    border: '1px solid #cbd5e1',
                    background: '#f8fafc',
                    flexShrink: 0,
                  }}
                  onError={e => {
                    ;(e.currentTarget as HTMLImageElement).style.display = 'none'
                  }}
                />
              )}

              {!disabled && value.options.length > 1 && (
                <button
                  type="button"
                  onClick={() => handleRemoveOption(idx)}
                  title={`Xóa phương án ${opt.key}`}
                  style={{
                    border: 'none',
                    background: 'transparent',
                    color: '#ef4444',
                    cursor: 'pointer',
                    fontSize: 13,
                    padding: '0 4px',
                    lineHeight: 1,
                  }}
                >
                  ✕
                </button>
              )}
            </div>
          ))}

          {!disabled && (
            <div>
              <button
                type="button"
                onClick={handleAddOption}
                style={{
                  padding: '5px 12px',
                  borderRadius: 7,
                  border: '1px dashed #0284c7',
                  background: '#f0f9ff',
                  color: '#0369a1',
                  fontSize: 12.5,
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                ＋ Thêm phương án ({String.fromCharCode(65 + value.options.length)})
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

/**
 * Wrapper dùng trực tiếp cho SqlTableManager (giữ state mượt khi gõ và đồng bộ JSON ra ngoài)
 */
export function SqlPhuongAnField({
  initialRaw,
  disabled,
  onChangeJson,
}: {
  initialRaw: any
  disabled?: boolean
  onChangeJson: (jsonString: string) => void
}) {
  const [state, setState] = useState<PhuongAnEditorState>(() => parsePhuongAnToState(initialRaw))

  const handleUpdate = (next: PhuongAnEditorState) => {
    setState(next)
    onChangeJson(JSON.stringify(serializePhuongAnState(next), null, 2))
  }

  return <PhuongAnMenuInput value={state} onChange={handleUpdate} disabled={disabled} />
}
