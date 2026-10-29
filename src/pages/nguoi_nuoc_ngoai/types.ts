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
  group: 'Từ vựng' | 'Ngữ pháp' | 'Phát âm – Thanh điệu';
  question: string;
  options: Option[];
  answer: string;   // A | B | C | D | E
  explain?: string;
}

// ── 2. Điền từ vào chỗ trống ─────────────────────────────────
export type FillKind = 'drag-bank' | 'type-image' | 'letter-order';

export interface FillQuestion {
  id: number;
  kind: FillKind;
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
}

/** Mô tả một bài tập tổng hợp */
export interface ExerciseSetInfo {
  id: string;
  title: string;
  level: string;
  week: number;
  description: string;
}
