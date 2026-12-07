// ============================================================
// types.ts – Kiểu dữ liệu dùng chung cho khối "Người nước ngoài"
// ============================================================

/** Một lựa chọn trong câu hỏi trắc nghiệm */
export interface Option {
  key: string;   // A | B | C | D | E
  text: string;
}

/** Kết quả chấm của một câu hỏi */
export interface GradeResult {
  correct: boolean;
  detail?: string;   // giải thích / đáp án đúng
}

/** Trạng thái làm bài của một bài tập */
export interface ExerciseState {
  answered: Record<number, GradeResult>;  // theo chỉ số câu hỏi
  missing: number[];                      // các câu chưa đúng
  showAnswers: boolean;
  allDone: boolean;
}

// ── 1. Trắc nghiệm ───────────────────────────────────────────
export interface McqQuestion {
  id: number;
  group: 'Từ vựng' | 'Ngữ pháp' | 'Phát âm – Thanh điệu' | string;
  question: string;
  options: Option[];
  answer: string;   // A | B | C | D | E
  explain?: string;
  am_thanh?: string;
  hinh_anh?: string;
  du_lieu_phuong_an?: any;
}

// ── 2. Điền từ vào chỗ trống ─────────────────────────────────
export type FillKind = 'drag-bank' | 'type-image' | 'letter-order';

export interface FillQuestion {
  id: number;
  kind: FillKind;
  subKind?: string;
  /** Câu có ký hiệu ___ tại vị trí cần điền */
  sentence: string;
  answer: string;
  /** Dạng 1 – ngân hàng từ dùng để kéo thả */
  bank?: string[];
  /** Dạng 2 & 3 – hình ảnh gợi ý */
  image?: string;
  /** Dạng 3 – các chữ cái đã xáo trộn */
  letters?: string[];
  hint?: string;
  am_thanh?: string;
  hinh_anh?: string;
  du_lieu_phuong_an?: any;
}

// ── 3. Ngữ pháp ──────────────────────────────────────────────
export type GrammarKind = 'drag-fill' | 'rewrite' | 'arrange' | 'image-arrange';

export interface GrammarQuestion {
  id: number;
  kind: GrammarKind;
  instruction: string;
  /** Câu nguồn có ___ (drag-fill) hoặc câu/đoạn cần sắp xếp */
  prompt: string;
  answer: string;
  /** Các cách viết khác vẫn được chấp nhận (rewrite) */
  acceptAlso?: string[];
  bank?: string[];
  words?: string[];       // các từ đã xáo trộn (arrange)
  image?: string;
  hint?: string;
  am_thanh?: string;
  hinh_anh?: string;
  du_lieu_phuong_an?: any;
}

// ── 4. Hội thoại ─────────────────────────────────────────────
export type DialogueKind = 'mcq' | 'arrange' | 'drag-word';

export interface DialogueLine {
  speaker: string;
  text: string;
}

export interface DialogueBlank {
  before: string;
  after: string;
  answer: string;
}

export interface DialogueQuestion {
  id: number;
  kind: DialogueKind;
  title: string;
  instruction: string;
  /** Hội thoại mẫu (đã hoàn chỉnh) */
  lines: DialogueLine[];
  // mcq
  options?: Option[];
  answer?: string;
  // arrange
  linesShuffled?: string[];
  // drag-word
  bank?: string[];
  blanks?: DialogueBlank[];
  explain?: string;
  am_thanh?: string;
  hinh_anh?: string;
  du_lieu_phuong_an?: any;
}

// ── 5. Nghe ──────────────────────────────────────────────────
export type ListeningKind = 'listen-mcq' | 'listen-fill' | 'listen-image';

export interface ListeningQuestion {
  id: number;
  kind: ListeningKind;
  /** Nội dung câu được đọc (dùng cho TTS) */
  audioText: string;
  audioSrc?: string;
  instruction: string;
  // mcq
  options?: Option[];
  answer?: string;
  // fill
  sentence?: string;
  // image
  images?: { id: string; src: string; label: string }[];
  correctImage?: string;
  explanation?: string;
  am_thanh?: string;
  hinh_anh?: string;
  du_lieu_phuong_an?: any;
}

/** Mô tả một bài tập tổng hợp */
export interface ExerciseSetInfo {
  id: string;
  title: string;
  level: string;
  week: number;
  description: string;
}

// ============================================================================
// ── CÁC MODEL CHUẨN TƯƠNG ỨNG DATABASE MYSQL (backend/server.js dòng 838-1397)
// ============================================================================

/** 1. Model bảng bai_hoc_nn */
export interface BaiHocNNModel {
  id: number;
  loai_phan: 'phat_am' | 'chu_de';
  ma_bai: string;
  bo_bai?: number;
  so_bai?: number;
  ten_bai_vn: string;
  ten_bai_en?: string;
  mo_ta_vn?: string | null;
  mo_ta_en?: string | null;
  cap_do: 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
  thu_tu: number;
  trang_thai: number; // 1: Bật/Áp dụng, 0: Tắt/Ẩn
  roadmap_x?: number;
  roadmap_y?: number;
  created_at?: string;
  updated_at?: string;
}

/** 2. Model bảng phan_bai_nn */
export interface PhanBaiNNModel {
  id: number;
  bai_hoc_id: number;
  so_phan: number;
  ten_phan_vn: string;
  ten_phan_en?: string;
  noi_dung?: string;
  created_at?: string;
}

/** 3. Model bảng ky_nang */
export interface KyNangNNModel {
  id_ky_nang: number;
  ma_ky_nang: string;
  ten_ky_nang: string;
  mo_ta?: string;
  icon?: string;
  lop?: number;
  url_link?: string;
}

/** 4. Model bảng bai_tap_ky_nang */
export interface BaiTapKyNangModel {
  id: number;
  bai_hoc_id: number;
  ky_nang_id: number;
  tu_tv: string;
  goi_y?: string;
  am_thanh?: string;
  hinh_anh?: string;
  thu_tu: number;
  ten_ky_nang?: string;
  ma_ky_nang?: string;
  ky_nang_icon?: string;
}

/** 5. Model bảng tu_vung */
export interface TuVungNNModel {
  id: number;
  bai_hoc_id: number;
  tu_tv: string;
  loai_tu: 'N' | 'V' | 'ADJ' | 'ADV';
  nghia_en: string;
  am_thanh?: string;
  hinh_anh?: string;
  vi_du?: string;
  thu_tu: number;
}

/** 6. Model bảng cau_hoi_nn */
export interface CauHoiNNModel {
  id: number;
  bai_hoc_id: number;
  dang_bai: 'trac_nghiem' | 'dien_tu' | 'ngu_phap' | 'hoi_thoai' | 'nghe_dien_tu';
  phan_loai_phu?: string | null;
  de_bai: string;
  chu_thich?: string | null;
  du_lieu_phuong_an: Record<string, string> | any;
  dap_an_chuan: string;
  am_thanh?: string | null;
  hinh_anh?: string | null;
  hien_thi: number;
  thu_tu: number;
  created_at?: string;
  updated_at?: string;
}

/** 7. Model bảng ket_qua_chinh_ta */
export interface KetQuaChinhTaModel {
  id: number;
  nguoi_dung_id: number;
  bai_tap_id: number;
  dap_an_nguoi_dung: string;
  dung_sai: number; // 1: Đúng, 0: Sai
  ngay_lam?: string;
  ho_ten?: string;
  ten_dangnhap?: string;
  tu_tv?: string;
  goi_y?: string;
}
