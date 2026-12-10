// ============================================================================
// ExerciseAdminManager.tsx – Trang quản lý bài tập tổng hợp cho Admin
// Dành cho: Phần 2 – Bài 4 (A1), Phần 3 – Bài 5 (A2)
// ============================================================================
import React, { useState, useEffect, useMemo } from 'react'
import BASE_URL, { API_ENDPOINTS } from '../../config/apiConfig'
import PhuongAnMenuInput, {
  PhuongAnEditorState,
  makeDefaultOptions,
  parsePhuongAnToState,
  renderPhuongAnPreview,
  serializePhuongAnState,
} from '../../components/PhuongAnMenuInput'
import './nguoi_nuoc_ngoai_admin.css'
import PaginationBar, { sortDescByKey } from '../../components/PaginationBar'
import {
  McqQuestion,
  FillQuestion,
  GrammarQuestion,
  DialogueQuestion,
  ListeningQuestion,
} from './types'

export type AdminExerciseTab = 'full' | 'trac-nghiem' | 'dien-tu' | 'ngu-phap' | 'hoi-thoai' | 'nghe'

export interface UnifiedQuestion {
  uniqueId: string
  originalId: number
  kindType: 'mcq' | 'fill' | 'grammar' | 'dialogue' | 'listening'
  categoryLabel: string
  subKind?: string
  promptOrQuestion: string
  correctAnswer: string
  optionsOrData?: string
  rawPhuongAn?: any
  hintOrExplain?: string
  amThanh?: string
  hinhAnh?: string
  status: 'active' | 'inactive'
  rawData: McqQuestion | FillQuestion | GrammarQuestion | DialogueQuestion | ListeningQuestion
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

interface ExerciseAdminManagerProps {
  lessonId: 'p2b4' | 'p3b5'
  title: string
  level: 'A1' | 'A2'
  week: number
  description: string
  defaultTab?: AdminExerciseTab
  initialData: {
    mcq: McqQuestion[]
    fill: FillQuestion[]
    grammar: GrammarQuestion[]
    dialogue: DialogueQuestion[]
    listening: ListeningQuestion[]
  }
}

export default function ExerciseAdminManager({
  lessonId,
  title,
  level,
  week,
  description,
  defaultTab = 'full',
  initialData,
}: ExerciseAdminManagerProps) {
  const [currentTab, setCurrentTab] = useState<AdminExerciseTab>(defaultTab)

  // Đồng bộ tab khi defaultTab từ props (sidebar) thay đổi
  useEffect(() => {
    if (defaultTab) {
      setCurrentTab(defaultTab)
    }
  }, [defaultTab])

  const dbLessonId = lessonId === 'p2b4' ? 14 : 9
  const [loading, setLoading] = useState(false)
  const [dbStatus, setDbStatus] = useState<'connected' | 'syncing' | 'offline'>('offline')

  // Lưu trữ danh sách câu hỏi trong State để hỗ trợ CRUD
  const [mcqQuestions, setMcqQuestions] = useState<McqQuestion[]>(initialData.mcq)
  const [fillQuestions, setFillQuestions] = useState<FillQuestion[]>(initialData.fill)
  const [grammarQuestions, setGrammarQuestions] = useState<GrammarQuestion[]>(initialData.grammar)
  const [dialogueQuestions, setDialogueQuestions] = useState<DialogueQuestion[]>(initialData.dialogue)
  const [listeningQuestions, setListeningQuestions] = useState<ListeningQuestion[]>(initialData.listening)

  // ── 1. TẢI DỮ LIỆU CÂU HỎI TỪ MYSQL (GET /api/cau-hoi-nn?bai_hoc_id=...) ──
  const fetchQuestionsFromDB = async () => {
    setLoading(true)
    try {
      const res = await fetch(`${API_ENDPOINTS.CAU_HOI_NN}?bai_hoc_id=${dbLessonId}`)
      if (!res.ok) throw new Error('Network error')
      const data = await res.json()
      if (Array.isArray(data) && data.length > 0) {
        const newMcq: McqQuestion[] = []
        const newFill: FillQuestion[] = []
        const newGrammar: GrammarQuestion[] = []
        const newDialogue: DialogueQuestion[] = []
        const newListening: ListeningQuestion[] = []

        data.forEach(item => {
          let parsedOptions = item.du_lieu_phuong_an
          if (typeof parsedOptions === 'string') {
            try { parsedOptions = JSON.parse(parsedOptions); } catch (e) { parsedOptions = {}; }
          }

          if (item.dang_bai === 'trac_nghiem') {
            let opts: { key: string; text: string }[] = []
            if (Array.isArray(parsedOptions)) {
              opts = parsedOptions
            } else if (Array.isArray(parsedOptions?.options)) {
              opts = parsedOptions.options
            } else if (parsedOptions && typeof parsedOptions === 'object') {
              opts = Object.entries(parsedOptions)
                .filter(([k]) => /^[A-Z]$/i.test(k))
                .map(([key, text]) => ({ key, text: typeof text === 'object' && text !== null ? String((text as any).text || '') : String(text) }))
            }
            newMcq.push({
              id: item.id,
              group: item.phan_loai_phu ?? '',
              question: item.de_bai ?? '',
              options: opts,
              answer: item.dap_an_chuan ?? '',
              explain: item.chu_thich ?? undefined,
              am_thanh: item.am_thanh || undefined,
              hinh_anh: item.hinh_anh || undefined,
              du_lieu_phuong_an: parsedOptions,
            })
          } else if (item.dang_bai === 'dien_tu') {
            newFill.push({
              id: item.id,
              kind: 'drag-bank',
              subKind: item.phan_loai_phu ?? '',
              sentence: item.de_bai ?? '',
              answer: item.dap_an_chuan ?? '',
              bank: parsedOptions?.bank || [],
              image: item.hinh_anh || undefined,
              letters: parsedOptions?.letters || [],
              hint: item.chu_thich ?? undefined,
              am_thanh: item.am_thanh || undefined,
              hinh_anh: item.hinh_anh || undefined,
              du_lieu_phuong_an: parsedOptions,
            })
          } else if (item.dang_bai === 'ngu_phap') {
            newGrammar.push({
              id: item.id,
              kind: 'arrange',
              instruction: item.phan_loai_phu ?? '',
              prompt: item.de_bai ?? '',
              answer: item.dap_an_chuan ?? '',
              words: parsedOptions?.words || [],
              bank: parsedOptions?.bank || [],
              image: item.hinh_anh || undefined,
              hint: item.chu_thich ?? undefined,
              am_thanh: item.am_thanh || undefined,
              hinh_anh: item.hinh_anh || undefined,
              du_lieu_phuong_an: parsedOptions,
            })
          } else if (item.dang_bai === 'hoi_thoai') {
            newDialogue.push({
              id: item.id,
              kind: 'mcq',
              title: item.phan_loai_phu ?? '',
              instruction: item.de_bai ?? '',
              lines: parsedOptions?.lines || [],
              options: parsedOptions?.options || [],
              blanks: parsedOptions?.blanks || [],
              answer: item.dap_an_chuan ?? '',
              explain: item.chu_thich ?? undefined,
              am_thanh: item.am_thanh || undefined,
              hinh_anh: item.hinh_anh || undefined,
              du_lieu_phuong_an: parsedOptions,
            })
          } else if (item.dang_bai === 'nghe_dien_tu') {
            newListening.push({
              id: item.id,
              kind: 'listen-mcq',
              audioText: item.de_bai ?? '',
              audioSrc: item.am_thanh || undefined,
              instruction: item.phan_loai_phu ?? '',
              options: parsedOptions?.options || [],
              sentence: parsedOptions?.sentence,
              images: parsedOptions?.images,
              answer: item.dap_an_chuan ?? '',
              explanation: item.chu_thich ?? undefined,
              am_thanh: item.am_thanh || undefined,
              hinh_anh: item.hinh_anh || undefined,
              du_lieu_phuong_an: parsedOptions,
            })
          }
        })

        if (newMcq.length > 0) setMcqQuestions(newMcq)
        if (newFill.length > 0) setFillQuestions(newFill)
        if (newGrammar.length > 0) setGrammarQuestions(newGrammar)
        if (newDialogue.length > 0) setDialogueQuestions(newDialogue)
        if (newListening.length > 0) setListeningQuestions(newListening)

        setDbStatus('connected')
      } else {
        setDbStatus('offline')
      }
    } catch {
      setDbStatus('offline')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchQuestionsFromDB()
  }, [lessonId])

  // ── 2. ĐỒNG BỘ TOÀN BỘ CÂU HỎI LÊN MYSQL (SEEDED) ──
  const handleSyncAllToDB = async () => {
    setLoading(true)
    try {
      // 1. MCQ
      for (const q of initialData.mcq) {
        const optionsObj: Record<string, string> = {}
        q.options.forEach(o => { optionsObj[o.key] = o.text })
        await fetch(API_ENDPOINTS.CAU_HOI_NN, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            bai_hoc_id: dbLessonId,
            dang_bai: 'trac_nghiem',
            phan_loai_phu: q.group,
            de_bai: q.question,
            chu_thich: q.explain,
            dap_an_chuan: q.answer,
            am_thanh: q.am_thanh || null,
            hinh_anh: q.hinh_anh || null,
            du_lieu_phuong_an: optionsObj,
          }),
        })
      }
      // 2. Fill
      for (const q of initialData.fill) {
        await fetch(API_ENDPOINTS.CAU_HOI_NN, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            bai_hoc_id: dbLessonId,
            dang_bai: 'dien_tu',
            phan_loai_phu: q.kind === 'drag-bank' ? 'Kéo thả từ' : 'Điền từ',
            de_bai: q.sentence,
            chu_thich: q.hint,
            dap_an_chuan: q.answer,
            am_thanh: q.am_thanh || null,
            hinh_anh: q.hinh_anh || q.image || null,
            du_lieu_phuong_an: { bank: q.bank || [], letters: q.letters || [] },
          }),
        })
      }
      // 3. Grammar
      for (const q of initialData.grammar) {
        await fetch(API_ENDPOINTS.CAU_HOI_NN, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            bai_hoc_id: dbLessonId,
            dang_bai: 'ngu_phap',
            phan_loai_phu: q.instruction,
            de_bai: q.prompt,
            chu_thich: q.hint,
            dap_an_chuan: q.answer,
            am_thanh: q.am_thanh || null,
            hinh_anh: q.hinh_anh || q.image || null,
            du_lieu_phuong_an: { words: q.words || [], bank: q.bank || [] },
          }),
        })
      }
      // 4. Dialogue
      for (const q of initialData.dialogue) {
        await fetch(API_ENDPOINTS.CAU_HOI_NN, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            bai_hoc_id: dbLessonId,
            dang_bai: 'hoi_thoai',
            phan_loai_phu: q.title,
            de_bai: q.instruction,
            chu_thich: q.explain,
            dap_an_chuan: q.answer || 'OK',
            am_thanh: q.am_thanh || null,
            hinh_anh: q.hinh_anh || null,
            du_lieu_phuong_an: { lines: q.lines || [], options: q.options || [], blanks: q.blanks || [] },
          }),
        })
      }
      // 5. Listening
      for (const q of initialData.listening) {
        await fetch(API_ENDPOINTS.CAU_HOI_NN, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            bai_hoc_id: dbLessonId,
            dang_bai: 'nghe_dien_tu',
            phan_loai_phu: q.instruction,
            de_bai: q.audioText,
            chu_thich: q.explanation,
            dap_an_chuan: q.answer || q.correctImage || '',
            am_thanh: q.am_thanh || q.audioSrc || null,
            hinh_anh: q.hinh_anh || null,
            du_lieu_phuong_an: { options: q.options || [], sentence: q.sentence || '', images: q.images || [] },
          }),
        })
      }
      await fetchQuestionsFromDB()
      alert(`Đã nạp thành công 50 câu hỏi của ${title}!`)
    } catch {
      alert('Lỗi nạp câu hỏi. Vui lòng thử lại sau!')
    } finally {
      setLoading(false)
    }
  }

  // Lưu trạng thái active/inactive theo uniqueId
  const [inactiveMap, setInactiveMap] = useState<Record<string, boolean>>({})

  // Bộ lọc & tìm kiếm
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all')
  const [page, setPage] = useState(1)
  const pageSize = 5

  useEffect(() => {
    setPage(1)
  }, [currentTab, searchTerm, statusFilter])

  // Modals state
  const [selectedQuestion, setSelectedQuestion] = useState<UnifiedQuestion | null>(null)
  const [detailModalOpen, setDetailModalOpen] = useState(false)
  const [editModalOpen, setEditModalOpen] = useState(false)
  const [createModalOpen, setCreateModalOpen] = useState(false)
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false)

  const [uploadingField, setUploadingField] = useState<string | null>(null)

  // Form edit state
  const [editForm, setEditForm] = useState({
    subKind: '',
    prompt: '',
    answer: '',
    explain: '',
    amThanh: '',
    hinhAnh: '',
  })
  const [editPhuongAn, setEditPhuongAn] = useState<PhuongAnEditorState>(() => ({
    mode: 'abcd',
    manualText: '',
    options: makeDefaultOptions(),
  }))

  // Form create state
  const [createForm, setCreateForm] = useState({
    kindType: 'mcq' as 'mcq' | 'fill' | 'grammar' | 'dialogue' | 'listening',
    group: 'Từ vựng',
    question: '',
    answer: '',
    explain: '',
    amThanh: '',
    hinhAnh: '',
  })
  const [createPhuongAn, setCreatePhuongAn] = useState<PhuongAnEditorState>(() => ({
    mode: 'abcd',
    manualText: '',
    options: makeDefaultOptions(),
  }))

  const handleUploadMedia = async (
    file: File | null,
    target: 'edit-audio' | 'edit-image' | 'create-audio' | 'create-image'
  ) => {
    if (!file) return
    setUploadingField(target)
    try {
      const fd = new FormData()
      fd.append('file', file)
      const res = await fetch(`${BASE_URL}/api/upload-file`, {
        method: 'POST',
        body: fd,
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data?.error || 'Tải file thất bại')
      if (target === 'edit-audio') setEditForm(prev => ({ ...prev, amThanh: data.url }))
      if (target === 'edit-image') setEditForm(prev => ({ ...prev, hinhAnh: data.url }))
      if (target === 'create-audio') setCreateForm(prev => ({ ...prev, amThanh: data.url }))
      if (target === 'create-image') setCreateForm(prev => ({ ...prev, hinhAnh: data.url }))
    } catch (err: any) {
      alert(err?.message || 'Lỗi tải file lên máy chủ!')
    } finally {
      setUploadingField(null)
    }
  }

  // Chuẩn hóa toàn bộ câu hỏi sang định dạng UnifiedQuestion để quản lý dễ dàng
  const allUnifiedList = useMemo<UnifiedQuestion[]>(() => {
    const list: UnifiedQuestion[] = []
    const toOptionsText = (raw: any): string | undefined => {
      if (raw === null || raw === undefined || raw === '') return undefined
      const parsed = parsePhuongAnToState(raw)
      if (parsed.mode === 'manual') return parsed.manualText || undefined
      const joined = parsed.options
        .filter(o => o.text.trim() !== '' || (o.image && o.image.trim() !== ''))
        .map(o => `${o.key}. ${o.text}`)
        .join('  |  ')
      return joined || undefined
    }

    // 1. MCQ
    mcqQuestions.forEach((q, idx) => {
      const uId = `mcq-${q.id}-${idx}`
      const rawPhuongAn = q.du_lieu_phuong_an ?? q.options
      list.push({
        uniqueId: uId,
        originalId: q.id,
        kindType: 'mcq',
        categoryLabel: 'Trắc nghiệm',
        subKind: q.group,
        promptOrQuestion: q.question,
        correctAnswer: q.answer,
        optionsOrData: toOptionsText(rawPhuongAn),
        rawPhuongAn,
        hintOrExplain: q.explain,
        amThanh: q.am_thanh,
        hinhAnh: q.hinh_anh,
        status: inactiveMap[uId] ? 'inactive' : 'active',
        rawData: q,
      })
    })

    // 2. Điền từ
    fillQuestions.forEach((q, idx) => {
      const uId = `fill-${q.id}-${idx}`
      const subLabel = q.kind === 'drag-bank' ? 'Kéo thả từ' : q.kind === 'type-image' ? 'Xem ảnh điền từ' : 'Sắp xếp chữ cái'
      const rawPhuongAn =
        q.du_lieu_phuong_an ??
        (q.bank?.length ? q.bank.join(', ') : q.letters?.length ? q.letters.join(', ') : '')
      list.push({
        uniqueId: uId,
        originalId: q.id,
        kindType: 'fill',
        categoryLabel: 'Điền từ',
        subKind: q.subKind !== undefined ? q.subKind : subLabel,
        promptOrQuestion: q.sentence,
        correctAnswer: q.answer,
        optionsOrData: toOptionsText(rawPhuongAn),
        rawPhuongAn,
        hintOrExplain: q.hint,
        amThanh: q.am_thanh,
        hinhAnh: q.hinh_anh || q.image,
        status: inactiveMap[uId] ? 'inactive' : 'active',
        rawData: q,
      })
    })

    // 3. Ngữ pháp
    grammarQuestions.forEach((q, idx) => {
      const uId = `grammar-${q.id}-${idx}`
      const subLabel = q.kind === 'drag-fill' ? 'Điền khuyết' : q.kind === 'rewrite' ? 'Viết lại câu' : 'Sắp xếp câu'
      const rawPhuongAn =
        q.du_lieu_phuong_an ??
        (q.words?.length ? q.words.join(' / ') : q.bank?.length ? q.bank.join(', ') : '')
      list.push({
        uniqueId: uId,
        originalId: q.id,
        kindType: 'grammar',
        categoryLabel: 'Ngữ pháp',
        subKind: q.instruction !== undefined ? q.instruction : subLabel,
        promptOrQuestion: q.prompt,
        correctAnswer: q.answer,
        optionsOrData: toOptionsText(rawPhuongAn),
        rawPhuongAn,
        hintOrExplain: q.hint,
        amThanh: q.am_thanh,
        hinhAnh: q.hinh_anh || q.image,
        status: inactiveMap[uId] ? 'inactive' : 'active',
        rawData: q,
      })
    })

    // 4. Hội thoại
    dialogueQuestions.forEach((q, idx) => {
      const uId = `dialogue-${q.id}-${idx}`
      const linesSummary = q.lines?.map(l => `${l.speaker}: ${l.text}`).join('\n')
      const defaultSub = q.kind === 'mcq' ? 'Chọn câu đáp' : q.kind === 'arrange' ? 'Sắp xếp hội thoại' : 'Điền lời thoại'
      const rawPhuongAn = q.du_lieu_phuong_an ?? (q.options?.length ? q.options : linesSummary || '')
      list.push({
        uniqueId: uId,
        originalId: q.id,
        kindType: 'dialogue',
        categoryLabel: 'Hội thoại',
        subKind: q.title !== undefined ? q.title : defaultSub,
        promptOrQuestion: q.instruction !== undefined ? q.instruction : linesSummary || '',
        correctAnswer:
          q.answer !== undefined
            ? q.answer
            : q.blanks
            ? q.blanks.map(b => b.answer).join(', ')
            : '',
        optionsOrData: toOptionsText(rawPhuongAn),
        rawPhuongAn,
        hintOrExplain: q.explain,
        amThanh: q.am_thanh,
        hinhAnh: q.hinh_anh,
        status: inactiveMap[uId] ? 'inactive' : 'active',
        rawData: q,
      })
    })

    // 5. Nghe
    listeningQuestions.forEach((q, idx) => {
      const uId = `listening-${q.id}-${idx}`
      const subLabel = q.kind === 'listen-mcq' ? 'Nghe chọn đáp án' : q.kind === 'listen-fill' ? 'Nghe điền từ' : 'Nghe chọn ảnh'
      const rawPhuongAn =
        q.du_lieu_phuong_an ??
        (q.images?.length ? { images: q.images } : q.options?.length ? q.options : q.sentence || '')
      list.push({
        uniqueId: uId,
        originalId: q.id,
        kindType: 'listening',
        categoryLabel: 'Nghe & Điền',
        subKind: q.instruction !== undefined ? q.instruction : subLabel,
        promptOrQuestion: q.audioText,
        correctAnswer: q.answer !== undefined ? q.answer : q.correctImage || '',
        optionsOrData: toOptionsText(rawPhuongAn),
        rawPhuongAn,
        hintOrExplain: q.explanation,
        amThanh: q.am_thanh || q.audioSrc,
        hinhAnh: q.hinh_anh || q.images?.[0]?.src,
        status: inactiveMap[uId] ? 'inactive' : 'active',
        rawData: q,
      })
    })

    return list
  }, [mcqQuestions, fillQuestions, grammarQuestions, dialogueQuestions, listeningQuestions, inactiveMap])

  // Lọc theo Tab
  const tabFilteredList = useMemo(() => {
    if (currentTab === 'full') return allUnifiedList
    const mapTabToKind: Record<string, string> = {
      'trac-nghiem': 'mcq',
      'dien-tu': 'fill',
      'ngu-phap': 'grammar',
      'hoi-thoai': 'dialogue',
      'nghe': 'listening',
    }
    const targetKind = mapTabToKind[currentTab]
    return allUnifiedList.filter(q => q.kindType === targetKind)
  }, [allUnifiedList, currentTab])

  // Lọc theo Search & Status & sắp xếp từ lớn đến nhỏ theo ID
  const finalList = useMemo(() => {
    const matched = tabFilteredList.filter(item => {
      const matchSearch =
        item.promptOrQuestion.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.correctAnswer.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (item.optionsOrData && item.optionsOrData.toLowerCase().includes(searchTerm.toLowerCase()))

      const matchStatus =
        statusFilter === 'all' ? true : item.status === statusFilter

      return matchSearch && matchStatus
    })
    return sortDescByKey(matched, 'originalId')
  }, [tabFilteredList, searchTerm, statusFilter])

  const totalPages = Math.max(1, Math.ceil(finalList.length / pageSize))
  const safePage = Math.min(Math.max(1, page), totalPages)
  const startOffset = (safePage - 1) * pageSize
  const pagedList = finalList.slice(startOffset, startOffset + pageSize)

  // Thống kê
  const totalCount = allUnifiedList.length
  const activeCount = allUnifiedList.filter(q => q.status === 'active').length
  const mcqCount = mcqQuestions.length
  const fillCount = fillQuestions.length
  const grammarCount = grammarQuestions.length
  const dialogueCount = dialogueQuestions.length
  const listeningCount = listeningQuestions.length

  // Thao tác bật/tắt hiển thị
  const toggleStatus = (uniqueId: string) => {
    setInactiveMap(prev => ({
      ...prev,
      [uniqueId]: !prev[uniqueId],
    }))
  }

  // Xem chi tiết
  const handleOpenDetail = (item: UnifiedQuestion) => {
    setSelectedQuestion(item)
    setDetailModalOpen(true)
  }

  // Mở modal sửa
  const handleOpenEdit = (item: UnifiedQuestion) => {
    setSelectedQuestion(item)
    setEditForm({
      subKind: item.subKind || '',
      prompt: item.promptOrQuestion ?? '',
      answer: item.correctAnswer ?? '',
      explain: item.hintOrExplain ?? '',
      amThanh: item.amThanh || '',
      hinhAnh: item.hinhAnh || '',
    })
    setEditPhuongAn(parsePhuongAnToState(item.rawPhuongAn ?? item.optionsOrData))
    setEditModalOpen(true)
  }

  // Lưu sửa
  const handleSaveEdit = async () => {
    if (!selectedQuestion) return
    const { kindType, originalId } = selectedQuestion

    const mappedDangBai =
      kindType === 'mcq'
        ? 'trac_nghiem'
        : kindType === 'fill'
        ? 'dien_tu'
        : kindType === 'grammar'
        ? 'ngu_phap'
        : kindType === 'dialogue'
        ? 'hoi_thoai'
        : 'nghe_dien_tu'

    const serializedPhuongAn = serializePhuongAnState(editPhuongAn)
    const nextOpts =
      editPhuongAn.mode === 'abcd' || editPhuongAn.mode === 'abcd_image'
        ? editPhuongAn.options.map(o => ({ key: o.key, text: o.text }))
        : []

    // Đồng bộ lên MySQL
    try {
      await fetch(`${API_ENDPOINTS.CAU_HOI_NN}/${originalId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          dang_bai: mappedDangBai,
          phan_loai_phu: editForm.subKind.trim() || null,
          de_bai: editForm.prompt,
          dap_an_chuan: editForm.answer,
          chu_thich: editForm.explain.trim() || null,
          du_lieu_phuong_an: serializedPhuongAn,
          am_thanh: editForm.amThanh.trim() || null,
          hinh_anh: editForm.hinhAnh.trim() || null,
        }),
      })
    } catch (err) {
      console.warn('Lỗi cập nhật câu hỏi MySQL:', err)
    }

    const nextAudio = editForm.amThanh.trim() || undefined
    const nextImg = editForm.hinhAnh.trim() || undefined
    const nextExplain = editForm.explain.trim() || undefined
    const nextSubKind = editForm.subKind.trim()

    if (kindType === 'mcq') {
      setMcqQuestions(prev =>
        prev.map(q =>
          q.id === originalId
            ? {
                ...q,
                group: nextSubKind,
                question: editForm.prompt,
                answer: editForm.answer,
                explain: nextExplain,
                options: nextOpts,
                am_thanh: nextAudio,
                hinh_anh: nextImg,
                du_lieu_phuong_an: serializedPhuongAn,
              }
            : q
        )
      )
    } else if (kindType === 'fill') {
      setFillQuestions(prev =>
        prev.map(q =>
          q.id === originalId
            ? {
                ...q,
                subKind: nextSubKind,
                sentence: editForm.prompt,
                answer: editForm.answer,
                hint: nextExplain,
                bank: undefined,
                letters: undefined,
                am_thanh: nextAudio,
                hinh_anh: nextImg,
                image: nextImg,
                du_lieu_phuong_an: serializedPhuongAn,
              }
            : q
        )
      )
    } else if (kindType === 'grammar') {
      setGrammarQuestions(prev =>
        prev.map(q =>
          q.id === originalId
            ? {
                ...q,
                instruction: nextSubKind,
                prompt: editForm.prompt,
                answer: editForm.answer,
                hint: nextExplain,
                words: undefined,
                bank: undefined,
                am_thanh: nextAudio,
                hinh_anh: nextImg,
                image: nextImg,
                du_lieu_phuong_an: serializedPhuongAn,
              }
            : q
        )
      )
    } else if (kindType === 'dialogue') {
      setDialogueQuestions(prev =>
        prev.map(q =>
          q.id === originalId
            ? {
                ...q,
                title: nextSubKind,
                instruction: editForm.prompt,
                answer: editForm.answer,
                explain: nextExplain,
                options: nextOpts,
                lines: [],
                blanks: undefined,
                am_thanh: nextAudio,
                hinh_anh: nextImg,
                du_lieu_phuong_an: serializedPhuongAn,
              }
            : q
        )
      )
    } else if (kindType === 'listening') {
      setListeningQuestions(prev =>
        prev.map(q =>
          q.id === originalId
            ? {
                ...q,
                instruction: nextSubKind,
                audioText: editForm.prompt,
                answer: editForm.answer,
                explanation: nextExplain,
                options: nextOpts,
                sentence: undefined,
                images: undefined,
                am_thanh: nextAudio,
                audioSrc: nextAudio,
                hinh_anh: nextImg,
                du_lieu_phuong_an: serializedPhuongAn,
              }
            : q
        )
      )
    }

    setEditModalOpen(false)
  }

  // Mở modal xác nhận xóa
  const handleOpenDelete = (item: UnifiedQuestion) => {
    setSelectedQuestion(item)
    setDeleteConfirmOpen(true)
  }

  // Thực hiện xóa
  const handleConfirmDelete = async () => {
    if (!selectedQuestion) return
    const { kindType, originalId } = selectedQuestion

    try {
      await fetch(`${API_ENDPOINTS.CAU_HOI_NN}/${originalId}`, {
        method: 'DELETE',
      })
    } catch (err) {
      console.warn('Lỗi xóa câu hỏi MySQL:', err)
    }

    if (kindType === 'mcq') {
      setMcqQuestions(prev => prev.filter(q => q.id !== originalId))
    } else if (kindType === 'fill') {
      setFillQuestions(prev => prev.filter(q => q.id !== originalId))
    } else if (kindType === 'grammar') {
      setGrammarQuestions(prev => prev.filter(q => q.id !== originalId))
    } else if (kindType === 'dialogue') {
      setDialogueQuestions(prev => prev.filter(q => q.id !== originalId))
    } else if (kindType === 'listening') {
      setListeningQuestions(prev => prev.filter(q => q.id !== originalId))
    }

    setDeleteConfirmOpen(false)
  }

  // Lưu tạo câu hỏi mới
  const handleSaveCreate = async () => {
    let newId = Date.now()

    const mappedDangBai =
      createForm.kindType === 'mcq'
        ? 'trac_nghiem'
        : createForm.kindType === 'fill'
        ? 'dien_tu'
        : createForm.kindType === 'grammar'
        ? 'ngu_phap'
        : createForm.kindType === 'dialogue'
        ? 'hoi_thoai'
        : 'nghe_dien_tu'

    const nextAudio = createForm.amThanh.trim() || undefined
    const nextImg = createForm.hinhAnh.trim() || undefined
    const serializedPhuongAn = serializePhuongAnState(createPhuongAn)
    const optionsFromMenu =
      createPhuongAn.mode === 'abcd' || createPhuongAn.mode === 'abcd_image'
        ? createPhuongAn.options.map(o => ({ key: o.key, text: o.text }))
        : []

    // Gửi lên MySQL (bảng cau_hoi_nn)
    try {
      const res = await fetch(API_ENDPOINTS.CAU_HOI_NN, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bai_hoc_id: dbLessonId,
          dang_bai: mappedDangBai,
          phan_loai_phu: createForm.group.trim() || null,
          de_bai: createForm.question,
          chu_thich: createForm.explain.trim() || null,
          dap_an_chuan: createForm.answer,
          am_thanh: nextAudio || null,
          hinh_anh: nextImg || null,
          du_lieu_phuong_an: serializedPhuongAn,
        }),
      })
      if (res.ok) {
        const saved = await res.json()
        if (saved?.id) newId = Number(saved.id)
      }
    } catch (err) {
      console.warn('Lỗi lưu câu hỏi MySQL:', err)
    }

    const nextExplain = createForm.explain.trim() || undefined

    if (createForm.kindType === 'mcq') {
      const newMcq: McqQuestion = {
        id: newId,
        group: createForm.group.trim(),
        question: createForm.question,
        options: optionsFromMenu,
        answer: createForm.answer,
        explain: nextExplain,
        am_thanh: nextAudio,
        hinh_anh: nextImg,
        du_lieu_phuong_an: serializedPhuongAn,
      }
      setMcqQuestions(prev => [newMcq, ...prev])
    } else if (createForm.kindType === 'fill') {
      const newFill: FillQuestion = {
        id: newId,
        kind: 'type-image',
        subKind: createForm.group.trim(),
        sentence: createForm.question,
        answer: createForm.answer,
        hint: nextExplain,
        am_thanh: nextAudio,
        hinh_anh: nextImg,
        image: nextImg,
        du_lieu_phuong_an: serializedPhuongAn,
      }
      setFillQuestions(prev => [newFill, ...prev])
    } else if (createForm.kindType === 'grammar') {
      const newGrammar: GrammarQuestion = {
        id: newId,
        kind: 'rewrite',
        instruction: createForm.group.trim(),
        prompt: createForm.question,
        answer: createForm.answer,
        hint: nextExplain,
        am_thanh: nextAudio,
        hinh_anh: nextImg,
        image: nextImg,
        du_lieu_phuong_an: serializedPhuongAn,
      }
      setGrammarQuestions(prev => [newGrammar, ...prev])
    } else if (createForm.kindType === 'dialogue') {
      const newDialogue: DialogueQuestion = {
        id: newId,
        kind: 'mcq',
        title: createForm.group.trim(),
        instruction: createForm.question,
        lines: [],
        options: optionsFromMenu.length > 0 ? optionsFromMenu : undefined,
        answer: createForm.answer,
        explain: nextExplain,
        am_thanh: nextAudio,
        hinh_anh: nextImg,
        du_lieu_phuong_an: serializedPhuongAn,
      }
      setDialogueQuestions(prev => [newDialogue, ...prev])
    } else if (createForm.kindType === 'listening') {
      const newListening: ListeningQuestion = {
        id: newId,
        kind: 'listen-mcq',
        audioText: createForm.question,
        audioSrc: nextAudio,
        instruction: createForm.group.trim(),
        options: optionsFromMenu.length > 0 ? optionsFromMenu : undefined,
        answer: createForm.answer,
        explanation: nextExplain,
        am_thanh: nextAudio,
        hinh_anh: nextImg,
        du_lieu_phuong_an: serializedPhuongAn,
      }
      setListeningQuestions(prev => [newListening, ...prev])
    }

    setCreateModalOpen(false)
    // Reset form
    setCreateForm({
      kindType: 'mcq',
      group: 'Từ vựng',
      question: '',
      answer: '',
      explain: '',
      amThanh: '',
      hinhAnh: '',
    })
    setCreatePhuongAn({
      mode: 'abcd',
      manualText: '',
      options: makeDefaultOptions(),
    })
  }

  return (
    <div className="nnn-admin-container">
      {/* ── Topbar Tiêu đề & Nút hành động ── */}
      <div className="nnn-admin-topbar">
        <div className="nnn-topbar-left">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <h2 className="nnn-admin-main-title">
              📚 {title} <span className={`nnn-level-badge ${level === 'A2' ? 'nnn-level-a2' : ''}`}>{level}</span>
              <span style={{ fontSize: '13px', color: 'var(--text-muted)', fontWeight: 'normal' }}>
                (Tuần {week})
              </span>
            </h2>
            {dbStatus === 'connected' ? (
              <span className="nnn-badge-sync" style={{ background: 'rgba(16,185,129,0.15)', color: '#059669', padding: '4px 8px', borderRadius: 6, fontSize: 11, fontWeight: 700 }}>
                🟢 Đã kết nối
              </span>
            ) : (
              <span className="nnn-badge-sync" style={{ background: 'rgba(245,158,11,0.15)', color: '#d97706', padding: '4px 8px', borderRadius: 6, fontSize: 11, fontWeight: 700 }}>
                ⚠️ Dữ liệu nội bộ
              </span>
            )}
          </div>
          <p className="nnn-admin-subtitle">{description} ·</p>
        </div>

        <div className="nnn-topbar-actions" style={{ display: 'flex', gap: 8 }}>
          <button className="nnn-btn" onClick={fetchQuestionsFromDB} title="Tải lại" disabled={loading}>
            🔄 Làm mới
          </button>
          <button className="nnn-btn" onClick={handleSyncAllToDB} title="Nạp nhanh 50 câu hỏi này" disabled={loading}>
            ☁️ Nạp dữ liệu
          </button>
          <button className="nnn-btn nnn-btn-primary" onClick={() => setCreateModalOpen(true)}>
            ＋ Thêm câu hỏi mới
          </button>
        </div>
      </div>

      {/* ── Thống kê tóm tắt ── */}
      <div className="nnn-admin-stats-bar">
        <div className="nnn-mini-stat">
          <div className="nnn-mini-stat-icon" style={{ background: 'rgba(59,130,246,0.12)', color: '#2563eb' }}>📝</div>
          <div>
            <div className="nnn-mini-stat-val">{totalCount}</div>
            <div className="nnn-mini-stat-lbl">Tổng số câu</div>
          </div>
        </div>

        <div className="nnn-mini-stat">
          <div className="nnn-mini-stat-icon" style={{ background: 'rgba(16,185,129,0.12)', color: '#059669' }}>✅</div>
          <div>
            <div className="nnn-mini-stat-val">{activeCount}</div>
            <div className="nnn-mini-stat-lbl">Đang kích hoạt</div>
          </div>
        </div>

        <div className="nnn-mini-stat">
          <div className="nnn-mini-stat-icon" style={{ background: 'rgba(59,130,246,0.1)', color: '#3b82f6' }}>🔡</div>
          <div>
            <div className="nnn-mini-stat-val">{mcqCount}</div>
            <div className="nnn-mini-stat-lbl">Trắc nghiệm</div>
          </div>
        </div>

        <div className="nnn-mini-stat">
          <div className="nnn-mini-stat-icon" style={{ background: 'rgba(139,92,246,0.1)', color: '#7c3aed' }}>✏️</div>
          <div>
            <div className="nnn-mini-stat-val">{fillCount}</div>
            <div className="nnn-mini-stat-lbl">Điền từ</div>
          </div>
        </div>

        <div className="nnn-mini-stat">
          <div className="nnn-mini-stat-icon" style={{ background: 'rgba(16,185,129,0.1)', color: '#10b981' }}>📋</div>
          <div>
            <div className="nnn-mini-stat-val">{grammarCount}</div>
            <div className="nnn-mini-stat-lbl">Ngữ pháp</div>
          </div>
        </div>

        <div className="nnn-mini-stat">
          <div className="nnn-mini-stat-icon" style={{ background: 'rgba(245,158,11,0.1)', color: '#d97706' }}>💬</div>
          <div>
            <div className="nnn-mini-stat-val">{dialogueCount}</div>
            <div className="nnn-mini-stat-lbl">Hội thoại</div>
          </div>
        </div>

        <div className="nnn-mini-stat">
          <div className="nnn-mini-stat-icon" style={{ background: 'rgba(236,72,153,0.1)', color: '#db2777' }}>🎧</div>
          <div>
            <div className="nnn-mini-stat-val">{listeningCount}</div>
            <div className="nnn-mini-stat-lbl">Nghe & Điền</div>
          </div>
        </div>
      </div>

      {/* ── Tabs phân dạng bài ── */}
      <div className="nnn-admin-tabs">
        <button
          className={`nnn-admin-tab-btn ${currentTab === 'full' ? 'is-active' : ''}`}
          onClick={() => setCurrentTab('full')}
        >
          📖 Tất cả câu hỏi <span className="nnn-tab-pill-count">{totalCount}</span>
        </button>
        <button
          className={`nnn-admin-tab-btn ${currentTab === 'trac-nghiem' ? 'is-active' : ''}`}
          onClick={() => setCurrentTab('trac-nghiem')}
        >
          🔡 Trắc nghiệm <span className="nnn-tab-pill-count">{mcqCount}</span>
        </button>
        <button
          className={`nnn-admin-tab-btn ${currentTab === 'dien-tu' ? 'is-active' : ''}`}
          onClick={() => setCurrentTab('dien-tu')}
        >
          ✏️ Điền từ <span className="nnn-tab-pill-count">{fillCount}</span>
        </button>
        <button
          className={`nnn-admin-tab-btn ${currentTab === 'ngu-phap' ? 'is-active' : ''}`}
          onClick={() => setCurrentTab('ngu-phap')}
        >
          📋 Ngữ pháp <span className="nnn-tab-pill-count">{grammarCount}</span>
        </button>
        <button
          className={`nnn-admin-tab-btn ${currentTab === 'hoi-thoai' ? 'is-active' : ''}`}
          onClick={() => setCurrentTab('hoi-thoai')}
        >
          💬 Hội thoại <span className="nnn-tab-pill-count">{dialogueCount}</span>
        </button>
        <button
          className={`nnn-admin-tab-btn ${currentTab === 'nghe' ? 'is-active' : ''}`}
          onClick={() => setCurrentTab('nghe')}
        >
          🎧 Nghe & Điền từ <span className="nnn-tab-pill-count">{listeningCount}</span>
        </button>
      </div>

      {/* ── Thanh điều khiển (Tìm kiếm, Trạng thái) ── */}
      <div className="nnn-admin-controls">
        <div className="nnn-search-box">
          <span className="nnn-search-icon">🔍</span>
          <input
            type="text"
            placeholder="Tìm theo nội dung câu hỏi, đáp án đúng, gợi ý..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="nnn-control-group">
          <select
            className="nnn-select-filter"
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value as any)}
          >
            <option value="all">Tất cả trạng thái</option>
            <option value="active">Mở</option>
            <option value="inactive">Đóng</option>
          </select>
          <span className="nnn-count-badge">{finalList.length} câu hiển thị</span>
        </div>
      </div>

      {/* ── Bảng danh sách câu hỏi Quản trị ── */}
      <div className="nnn-q-table-card">
        <div className="nnn-table-wrap" style={{ maxHeight: 'calc(100vh - 260px)' }}>
          <table className="nnn-q-table">
            <thead>
              <tr>
                <th style={{ width: '52px' }}>STT</th>
                <th style={{ width: '105px' }}>Dạng bài</th>
                <th style={{ minWidth: '200px' }}>Đề bài (de_bai)</th>
                <th style={{ minWidth: '200px' }}>Phương án (du_lieu_phuong_an)</th>
                <th style={{ minWidth: '105px' }}>Đáp án (dap_an_chuan)</th>
                <th style={{ minWidth: '135px' }}>Âm thanh (am_thanh)</th>
                <th style={{ minWidth: '105px' }}>Hình ảnh (hinh_anh)</th>
                <th style={{ width: '108px', textAlign: 'center' }}>Trạng thái</th>
                <th style={{ width: '108px', textAlign: 'center' }}>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {pagedList.map((item, index) => {
                const kindClassMap: Record<string, string> = {
                  mcq: 'nnn-kind-mcq',
                  fill: 'nnn-kind-fill',
                  grammar: 'nnn-kind-grammar',
                  dialogue: 'nnn-kind-dialogue',
                  listening: 'nnn-kind-listening',
                }

                return (
                  <tr key={item.uniqueId} style={{ opacity: item.status === 'inactive' ? 0.6 : 1 }}>
                    {/* 1. STT / ID */}
                    <td>
                      <div style={{ fontWeight: 700, color: 'var(--text-muted)', fontSize: '12px' }}>
                        #{startOffset + index + 1}
                      </div>
                      <code style={{ fontSize: '10px', color: '#94a3b8' }}>ID:{item.originalId}</code>
                    </td>

                    {/* 2. Dạng bài & Nhóm */}
                    <td>
                      <span className={`nnn-kind-badge ${kindClassMap[item.kindType]}`}>
                        {item.categoryLabel}
                      </span>
                      {item.subKind && (
                        <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
                          {item.subKind}
                        </div>
                      )}
                    </td>

                    {/* 3. Nội dung câu hỏi */}
                    <td>
                      <div
                        style={{
                          maxWidth: '280px',
                          maxHeight: '110px',
                          overflowY: 'auto',
                          padding: '7px 10px',
                          background: '#f8fafc',
                          border: '1px solid #e2e8f0',
                          borderRadius: '8px',
                          whiteSpace: 'pre-wrap',
                          wordBreak: 'break-word',
                          lineHeight: 1.5,
                          fontSize: '13px',
                          color: 'var(--text-primary)',
                        }}
                      >
                        <div style={{ fontWeight: 600 }}>
                          {item.promptOrQuestion}
                        </div>
                        {item.hintOrExplain && (
                          <div style={{ fontSize: '11.5px', color: '#b45309', fontStyle: 'italic', marginTop: 4 }}>
                            💡 {item.hintOrExplain}
                          </div>
                        )}
                      </div>
                    </td>

                    {/* 4. Dữ liệu / Các phương án */}
                    <td>
                      <div
                        style={{
                          maxWidth: '270px',
                          maxHeight: '110px',
                          overflowY: 'auto',
                          padding: '7px 10px',
                          background: '#f0f9ff',
                          border: '1px solid #bae6fd',
                          borderRadius: '8px',
                          whiteSpace: 'pre-wrap',
                          wordBreak: 'break-word',
                          lineHeight: 1.45,
                          fontSize: '12.5px',
                        color: '#0c4a6e',
                      }}
                    >
                      {renderPhuongAnPreview(item.rawPhuongAn ?? item.optionsOrData)}
                    </div>
                  </td>

                    {/* 5. Đáp án đúng */}
                    <td>
                      <div
                        style={{
                          maxWidth: '170px',
                          maxHeight: '110px',
                          overflowY: 'auto',
                          padding: '6px 10px',
                          background: '#f0fdf4',
                          border: '1px solid #bbf7d0',
                          borderRadius: '8px',
                          whiteSpace: 'pre-wrap',
                          wordBreak: 'break-word',
                          lineHeight: 1.45,
                          fontSize: '13px',
                          fontWeight: 700,
                          color: '#14532d',
                        }}
                      >
                        ✓ {item.correctAnswer}
                      </div>
                    </td>

                    {/* 6. Âm thanh (am_thanh) */}
                    <td>
                      {item.amThanh ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                          <audio
                            controls
                            preload="none"
                            src={resolveMediaUrl(item.amThanh)}
                            style={{ height: 28, width: 145 }}
                          />
                          <code style={{ fontSize: 10.5, color: '#64748b', wordBreak: 'break-all', maxWidth: 150 }}>
                            {item.amThanh}
                          </code>
                        </div>
                      ) : (
                        <span style={{ color: '#94a3b8', fontSize: 11.5, fontStyle: 'italic', whiteSpace: 'nowrap' }}>
                          🔇 Trống
                        </span>
                      )}
                    </td>

                    {/* 7. Hình ảnh (hinh_anh) */}
                    <td>
                      {item.hinhAnh ? (
                        item.hinhAnh.length <= 6 && !item.hinhAnh.includes('/') && !item.hinhAnh.startsWith('data:') ? (
                          <span style={{ fontSize: 24 }}>{item.hinhAnh}</span>
                        ) : (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                            <img
                              src={resolveMediaUrl(item.hinhAnh)}
                              alt="Hình minh họa"
                              style={{
                                width: 64,
                                height: 50,
                                objectFit: 'contain',
                                borderRadius: 6,
                                border: '1px solid #cbd5e1',
                                background: '#f8fafc',
                              }}
                              onError={e => {
                                ;(e.currentTarget as HTMLImageElement).style.display = 'none'
                              }}
                            />
                          </div>
                        )
                      ) : (
                        <span style={{ color: '#94a3b8', fontSize: 11.5, fontStyle: 'italic', whiteSpace: 'nowrap' }}>
                          🖼️ Trống
                        </span>
                      )}
                    </td>

                    {/* 8. Toggle trạng thái */}
                    <td style={{ textAlign: 'center' }}>
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                        <label className="nnn-toggle-switch" title={item.status === 'active' ? 'Mở' : 'Đóng'}>
                          <input
                            type="checkbox"
                            checked={item.status === 'active'}
                            onChange={() => toggleStatus(item.uniqueId)}
                          />
                          <span className="nnn-slider"></span>
                        </label>
                        <span className={`status-badge ${item.status === 'active' ? 'status-active' : 'status-inactive'}`}>
                          {item.status === 'active' ? 'Mở' : 'Đóng'}
                        </span>
                      </div>
                    </td>

                    {/* 7. Nút thao tác */}
                    <td>
                      <div className="nnn-action-btn-group" style={{ justifyContent: 'center' }}>
                        <button
                          className="nnn-btn-icon"
                          title="Xem chi tiết"
                          onClick={() => handleOpenDetail(item)}
                        >
                          👁️
                        </button>
                        <button
                          className="nnn-btn-icon"
                          title="Chỉnh sửa câu hỏi"
                          onClick={() => handleOpenEdit(item)}
                        >
                          ✏️
                        </button>
                        <button
                          className="nnn-btn-icon delete"
                          title="Xóa câu hỏi"
                          onClick={() => handleOpenDelete(item)}
                        >
                          🗑️
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}

              {finalList.length === 0 && (
                <tr>
                  <td colSpan={9} style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                    🔍 Không tìm thấy câu hỏi nào phù hợp với bộ lọc hiện tại.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <PaginationBar
          page={safePage}
          totalItems={finalList.length}
          pageSize={pageSize}
          unitLabel="câu hỏi"
          onPageChange={setPage}
        />
      </div>

      {/* ── MODAL: XEM CHI TIẾT CÂU HỎI ── */}
      {detailModalOpen && selectedQuestion && (
        <div className="nnn-modal-overlay" onClick={() => setDetailModalOpen(false)}>
          <div className="nnn-modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 640 }}>
            <div className="nnn-modal-header">
              <h3>🔍 Chi tiết câu hỏi #{selectedQuestion.originalId}</h3>
              <button className="nnn-modal-close" onClick={() => setDetailModalOpen(false)}>✕</button>
            </div>
            <div className="nnn-modal-body">
              <div className="nnn-detail-grid">
                <div className="nnn-detail-lbl">Dạng bài tập:</div>
                <div className="nnn-detail-val">
                  <strong>{selectedQuestion.categoryLabel}</strong> ({selectedQuestion.subKind || 'Chuẩn'})
                </div>

                <div className="nnn-detail-lbl">Nội dung câu hỏi:</div>
                <div className="nnn-detail-val">{selectedQuestion.promptOrQuestion}</div>

                <div className="nnn-detail-lbl">Đáp án chính xác:</div>
                <div className="nnn-detail-val">
                  <span className="nnn-answer-pill">✓ {selectedQuestion.correctAnswer}</span>
                </div>

                <div className="nnn-detail-lbl">Dữ liệu phương án:</div>
                <div className="nnn-detail-val">
                  {renderPhuongAnPreview(selectedQuestion.rawPhuongAn ?? selectedQuestion.optionsOrData)}
                </div>

                <div className="nnn-detail-lbl">Giải thích / Gợi ý:</div>
                <div className="nnn-detail-val">{selectedQuestion.hintOrExplain || 'Chưa cập nhật'}</div>

                <div className="nnn-detail-lbl">Âm thanh (am_thanh):</div>
                <div className="nnn-detail-val">
                  {selectedQuestion.amThanh ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                      <audio controls src={resolveMediaUrl(selectedQuestion.amThanh)} style={{ height: 34 }} />
                      <code style={{ fontSize: 11.5, color: '#64748b', wordBreak: 'break-all' }}>
                        {selectedQuestion.amThanh}
                      </code>
                    </div>
                  ) : (
                    <span style={{ color: '#94a3b8', fontStyle: 'italic' }}>Chưa có âm thanh</span>
                  )}
                </div>

                <div className="nnn-detail-lbl">Hình ảnh (hinh_anh):</div>
                <div className="nnn-detail-val">
                  {selectedQuestion.hinhAnh ? (
                    selectedQuestion.hinhAnh.length <= 6 &&
                    !selectedQuestion.hinhAnh.includes('/') &&
                    !selectedQuestion.hinhAnh.startsWith('data:') ? (
                      <span style={{ fontSize: 28 }}>{selectedQuestion.hinhAnh}</span>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                        <img
                          src={resolveMediaUrl(selectedQuestion.hinhAnh)}
                          alt="Hình minh họa"
                          style={{ maxWidth: 180, maxHeight: 130, objectFit: 'contain', borderRadius: 8, border: '1px solid #cbd5e1' }}
                        />
                        {!selectedQuestion.hinhAnh.startsWith('data:') && (
                          <code style={{ fontSize: 11.5, color: '#64748b', wordBreak: 'break-all' }}>
                            {selectedQuestion.hinhAnh}
                          </code>
                        )}
                      </div>
                    )
                  ) : (
                    <span style={{ color: '#94a3b8', fontStyle: 'italic' }}>Chưa có hình ảnh</span>
                  )}
                </div>

                <div className="nnn-detail-lbl">Trạng thái:</div>
                <div className="nnn-detail-val">
                  <span className={`status-badge ${selectedQuestion.status === 'active' ? 'status-active' : 'status-inactive'}`}>
                    {selectedQuestion.status === 'active' ? 'Mở' : 'Đóng'}
                  </span>
                </div>
              </div>

              {/* Hộp xem trước tương tác cho Admin */}
              <div className="nnn-preview-box">
                <div style={{ fontSize: '11px', fontWeight: 800, color: 'var(--accent)', textTransform: 'uppercase', marginBottom: 6 }}>
                  Mô phỏng hiển thị với người học:
                </div>
                <p style={{ margin: 0, fontWeight: 600, fontSize: '14px', color: 'var(--text-primary)' }}>
                  {selectedQuestion.promptOrQuestion}
                </p>
                {selectedQuestion.optionsOrData && (
                  <div style={{ marginTop: '8px', fontSize: '13px', color: 'var(--text-secondary)' }}>
                    {selectedQuestion.optionsOrData}
                  </div>
                )}
                <div style={{ marginTop: '10px', fontSize: '12px', color: '#059669', fontWeight: 700 }}>
                  ✔ Đáp án hệ thống kiểm tra: {selectedQuestion.correctAnswer}
                </div>
              </div>
            </div>
            <div className="nnn-modal-footer">
              <button className="nnn-btn" onClick={() => setDetailModalOpen(false)}>Đóng</button>
              <button
                className="nnn-btn nnn-btn-primary"
                onClick={() => {
                  setDetailModalOpen(false)
                  handleOpenEdit(selectedQuestion)
                }}
              >
                ✏️ Chỉnh sửa câu này
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── MODAL: CHỈNH SỬA CÂU HỎI ── */}
      {editModalOpen && selectedQuestion && (
        <div className="nnn-modal-overlay" onClick={() => setEditModalOpen(false)}>
          <div className="nnn-modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 740, width: '94vw' }}>
            <div className="nnn-modal-header">
              <h3>✏️ Chỉnh sửa câu hỏi #{selectedQuestion.originalId}</h3>
              <button className="nnn-modal-close" onClick={() => setEditModalOpen(false)}>✕</button>
            </div>
            <div className="nnn-modal-body">
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
                <div className="nnn-form-row">
                  <label>Dạng bài</label>
                  <input
                    className="nnn-input nnn-input-wide"
                    value={selectedQuestion.categoryLabel}
                    disabled
                    style={{ background: '#f1f5f9' }}
                  />
                </div>

                <div className="nnn-form-row">
                  <label>Phân loại phụ (phan_loai_phu)</label>
                  <input
                    className="nnn-input nnn-input-wide"
                    value={editForm.subKind}
                    onChange={e => setEditForm(prev => ({ ...prev, subKind: e.target.value }))}
                    placeholder="vd: Từ vựng, Điền từ, Nghe..."
                  />
                </div>

                <div className="nnn-form-row">
                  <label>Đáp án chuẩn (dap_an_chuan) *</label>
                  <input
                    className="nnn-input nnn-input-wide"
                    value={editForm.answer}
                    onChange={e => setEditForm(prev => ({ ...prev, answer: e.target.value }))}
                    placeholder="vd: A hoặc câu/từ đáp án đúng"
                  />
                </div>
              </div>

              <div className="nnn-form-row">
                <label>Nội dung câu hỏi / Đề bài (de_bai) *</label>
                <textarea
                  className="nnn-input nnn-input-wide"
                  rows={2}
                  style={{ lineHeight: 1.5, resize: 'vertical' }}
                  value={editForm.prompt}
                  onChange={e => setEditForm(prev => ({ ...prev, prompt: e.target.value }))}
                />
              </div>

              <div className="nnn-form-row">
                <label>Ngữ liệu phương án (du_lieu_phuong_an)</label>
                <PhuongAnMenuInput value={editPhuongAn} onChange={setEditPhuongAn} />
              </div>

              <div className="nnn-form-row">
                <label>Giải thích đáp án / Chú thích (chu_thich)</label>
                <textarea
                  className="nnn-input nnn-input-wide"
                  rows={2}
                  style={{ lineHeight: 1.5, resize: 'vertical' }}
                  value={editForm.explain}
                  onChange={e => setEditForm(prev => ({ ...prev, explain: e.target.value }))}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <div className="nnn-form-row">
                  <label>Âm thanh (am_thanh)</label>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <input
                      className="nnn-input nnn-input-wide"
                      placeholder="/uploads/... hoặc https://..."
                      value={editForm.amThanh}
                      onChange={e => setEditForm(prev => ({ ...prev, amThanh: e.target.value }))}
                    />
                    <label className="nnn-btn" style={{ cursor: 'pointer', whiteSpace: 'nowrap', margin: 0 }}>
                      {uploadingField === 'edit-audio' ? '⏳...' : '📁 Tải file'}
                      <input
                        type="file"
                        accept="audio/*"
                        style={{ display: 'none' }}
                        onChange={e => handleUploadMedia(e.target.files?.[0] || null, 'edit-audio')}
                      />
                    </label>
                  </div>
                  {editForm.amThanh && (
                    <audio controls src={resolveMediaUrl(editForm.amThanh)} style={{ height: 34, marginTop: 6, width: '100%' }} />
                  )}
                </div>

                <div className="nnn-form-row">
                  <label>Hình ảnh (hinh_anh)</label>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <input
                      className="nnn-input nnn-input-wide"
                      placeholder="/uploads/... hoặc https://..."
                      value={editForm.hinhAnh}
                      onChange={e => setEditForm(prev => ({ ...prev, hinhAnh: e.target.value }))}
                    />
                    <label className="nnn-btn" style={{ cursor: 'pointer', whiteSpace: 'nowrap', margin: 0 }}>
                      {uploadingField === 'edit-image' ? '⏳...' : '📁 Tải file'}
                      <input
                        type="file"
                        accept="image/*"
                        style={{ display: 'none' }}
                        onChange={e => handleUploadMedia(e.target.files?.[0] || null, 'edit-image')}
                      />
                    </label>
                  </div>
                  {editForm.hinhAnh && (editForm.hinhAnh.includes('/') || editForm.hinhAnh.startsWith('data:')) && (
                    <img
                      src={resolveMediaUrl(editForm.hinhAnh)}
                      alt="Preview"
                      style={{ maxHeight: 100, maxWidth: 180, objectFit: 'contain', borderRadius: 8, border: '1px solid #cbd5e1', marginTop: 6 }}
                    />
                  )}
                </div>
              </div>
            </div>
            <div className="nnn-modal-footer">
              <button className="nnn-btn" onClick={() => setEditModalOpen(false)}>Hủy</button>
              <button className="nnn-btn nnn-btn-primary" onClick={handleSaveEdit}>Lưu thay đổi</button>
            </div>
          </div>
        </div>
      )}

      {/* ── MODAL: THÊM CÂU HỎI MỚI ── */}
      {createModalOpen && (
        <div className="nnn-modal-overlay" onClick={() => setCreateModalOpen(false)}>
          <div className="nnn-modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 740, width: '94vw' }}>
            <div className="nnn-modal-header">
              <h3>＋ Thêm câu hỏi mới vào {title}</h3>
              <button className="nnn-modal-close" onClick={() => setCreateModalOpen(false)}>✕</button>
            </div>
            <div className="nnn-modal-body">
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
                <div className="nnn-form-row">
                  <label>Chọn dạng bài tập *</label>
                  <select
                    className="nnn-input nnn-input-wide"
                    value={createForm.kindType}
                    onChange={e => {
                      const nextKind = e.target.value as 'mcq' | 'fill' | 'grammar' | 'dialogue' | 'listening'
                      setCreateForm(prev => ({ ...prev, kindType: nextKind }))
                      if (nextKind === 'fill' || nextKind === 'grammar') {
                        setCreatePhuongAn(prev => ({ ...prev, mode: 'manual' }))
                      } else if (nextKind === 'mcq') {
                        setCreatePhuongAn(prev => ({ ...prev, mode: 'abcd' }))
                      }
                    }}
                  >
                    <option value="mcq">Trắc nghiệm (MCQ A/B/C/D)</option>
                    <option value="fill">Điền từ vào chỗ trống</option>
                    <option value="grammar">Ngữ pháp (Sắp xếp / Viết câu)</option>
                    <option value="dialogue">Hội thoại giao tiếp</option>
                    <option value="listening">Nghe & Điền từ</option>
                  </select>
                </div>

                <div className="nnn-form-row">
                  <label>Phân loại phụ (phan_loai_phu)</label>
                  <input
                    className="nnn-input nnn-input-wide"
                    value={createForm.group}
                    onChange={e => setCreateForm(prev => ({ ...prev, group: e.target.value }))}
                    placeholder="vd: Từ vựng, Điền từ..."
                  />
                </div>

                <div className="nnn-form-row">
                  <label>Đáp án chuẩn (dap_an_chuan) *</label>
                  <input
                    className="nnn-input nnn-input-wide"
                    placeholder={createForm.kindType === 'mcq' ? 'vd: A' : 'vd: từ hoặc câu đáp án đúng'}
                    value={createForm.answer}
                    onChange={e => setCreateForm(prev => ({ ...prev, answer: e.target.value }))}
                  />
                </div>
              </div>

              <div className="nnn-form-row">
                <label>Nội dung câu hỏi / Đề bài (de_bai) *</label>
                <textarea
                  className="nnn-input nnn-input-wide"
                  rows={2}
                  style={{ lineHeight: 1.5, resize: 'vertical' }}
                  placeholder="Nhập nội dung câu hỏi hoặc câu văn có ___"
                  value={createForm.question}
                  onChange={e => setCreateForm(prev => ({ ...prev, question: e.target.value }))}
                />
              </div>

              <div className="nnn-form-row">
                <label>Ngữ liệu phương án (du_lieu_phuong_an)</label>
                <PhuongAnMenuInput value={createPhuongAn} onChange={setCreatePhuongAn} />
              </div>

              <div className="nnn-form-row">
                <label>Gợi ý / Giải thích đáp án (chu_thich)</label>
                <textarea
                  className="nnn-input nnn-input-wide"
                  rows={2}
                  style={{ lineHeight: 1.5, resize: 'vertical' }}
                  placeholder="Gợi ý thêm cho học viên khi làm bài"
                  value={createForm.explain}
                  onChange={e => setCreateForm(prev => ({ ...prev, explain: e.target.value }))}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <div className="nnn-form-row">
                  <label>Âm thanh (am_thanh)</label>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <input
                      className="nnn-input nnn-input-wide"
                      placeholder="/uploads/... hoặc https://..."
                      value={createForm.amThanh}
                      onChange={e => setCreateForm(prev => ({ ...prev, amThanh: e.target.value }))}
                    />
                    <label className="nnn-btn" style={{ cursor: 'pointer', whiteSpace: 'nowrap', margin: 0 }}>
                      {uploadingField === 'create-audio' ? '⏳...' : '📁 Tải file'}
                      <input
                        type="file"
                        accept="audio/*"
                        style={{ display: 'none' }}
                        onChange={e => handleUploadMedia(e.target.files?.[0] || null, 'create-audio')}
                      />
                    </label>
                  </div>
                  {createForm.amThanh && (
                    <audio controls src={resolveMediaUrl(createForm.amThanh)} style={{ height: 34, marginTop: 6, width: '100%' }} />
                  )}
                </div>

                <div className="nnn-form-row">
                  <label>Hình ảnh (hinh_anh)</label>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <input
                      className="nnn-input nnn-input-wide"
                      placeholder="/uploads/... hoặc https://..."
                      value={createForm.hinhAnh}
                      onChange={e => setCreateForm(prev => ({ ...prev, hinhAnh: e.target.value }))}
                    />
                    <label className="nnn-btn" style={{ cursor: 'pointer', whiteSpace: 'nowrap', margin: 0 }}>
                      {uploadingField === 'create-image' ? '⏳...' : '📁 Tải file'}
                      <input
                        type="file"
                        accept="image/*"
                        style={{ display: 'none' }}
                        onChange={e => handleUploadMedia(e.target.files?.[0] || null, 'create-image')}
                      />
                    </label>
                  </div>
                  {createForm.hinhAnh && (createForm.hinhAnh.includes('/') || createForm.hinhAnh.startsWith('data:')) && (
                    <img
                      src={resolveMediaUrl(createForm.hinhAnh)}
                      alt="Preview"
                      style={{ maxHeight: 100, maxWidth: 180, objectFit: 'contain', borderRadius: 8, border: '1px solid #cbd5e1', marginTop: 6 }}
                    />
                  )}
                </div>
              </div>
            </div>
            <div className="nnn-modal-footer">
              <button className="nnn-btn" onClick={() => setCreateModalOpen(false)}>Hủy</button>
              <button className="nnn-btn nnn-btn-primary" onClick={handleSaveCreate}>Thêm vào ngân hàng đề</button>
            </div>
          </div>
        </div>
      )}

      {/* ── MODAL: XÁC NHẬN XÓA ── */}
      {deleteConfirmOpen && selectedQuestion && (
        <div className="nnn-modal-overlay" onClick={() => setDeleteConfirmOpen(false)}>
          <div className="nnn-modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 450 }}>
            <div className="nnn-modal-header">
              <h3 style={{ color: '#ef4444' }}>⚠️ Xác nhận xóa câu hỏi</h3>
              <button className="nnn-modal-close" onClick={() => setDeleteConfirmOpen(false)}>✕</button>
            </div>
            <div className="nnn-modal-body">
              <p style={{ margin: 0, fontSize: '14px', lineHeight: 1.6 }}>
                Bạn có chắc chắn muốn xóa câu hỏi <strong>#{selectedQuestion.originalId}</strong> ({selectedQuestion.categoryLabel}) này không?
              </p>
              <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '8px', padding: '10px 14px', marginTop: '10px', fontSize: '13px', color: '#991b1b' }}>
                "{selectedQuestion.promptOrQuestion}"
              </div>
            </div>
            <div className="nnn-modal-footer">
              <button className="nnn-btn" onClick={() => setDeleteConfirmOpen(false)}>Hủy</button>
              <button
                className="nnn-btn"
                style={{ background: '#ef4444', color: 'white', borderColor: 'transparent' }}
                onClick={handleConfirmDelete}
              >
                Xóa vĩnh viễn
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

