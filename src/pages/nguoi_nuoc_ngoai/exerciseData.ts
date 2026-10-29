// ============================================================
// exerciseData.ts – Dữ liệu bài tập khối "Người nước ngoài"
//   • Phần 2 – Bài 4  (A1)
//   • Phần 3 – Bài 5  (A2)
//   Mỗi dạng đúng 10 câu. Không khoá bài.
// ============================================================
import {
  DialogueQuestion,
  ExerciseSetInfo,
  FillQuestion,
  GrammarQuestion,
  ListeningQuestion,
  McqQuestion,
} from './types'

export const EXERCISE_SETS: ExerciseSetInfo[] = [
  {
    id: 'p2b4',
    title: 'Phần 2 – Bài 4',
    level: 'A1',
    week: 4,
    description:
      'Bài tập tổng hợp: trắc nghiệm, điền từ, ngữ pháp, hội thoại và nghe – điền từ.',
  },
  {
    id: 'p3b5',
    title: 'Phần 3 – Bài 5',
    level: 'A2',
    week: 5,
    description:
      'Bài tập tổng hợp nâng cao: trắc nghiệm, điền từ, ngữ pháp, hội thoại và nghe – điền từ.',
  },
]

// ── Ảnh minh hoạ (placeholder SVG data-URI, không phụ thuộc mạng) ──
const emojiImage = (emoji: string, label: string) =>
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="180" height="140">
      <rect width="180" height="140" rx="16" fill="#eef6ff" stroke="#93c5fd" stroke-width="3"/>
      <text x="90" y="82" font-size="60" text-anchor="middle">${emoji}</text>
      <text x="90" y="120" font-size="15" text-anchor="middle" fill="#1e3a8a" font-family="Arial">${label}</text>
    </svg>`
  )

type SetData = {
  mcq: McqQuestion[]
  fill: FillQuestion[]
  grammar: GrammarQuestion[]
  dialogue: DialogueQuestion[]
  listening: ListeningQuestion[]
}

// ══════════════════════════════════════════════════════════════
// PHẦN 2 – BÀI 4
// ══════════════════════════════════════════════════════════════
const P2B4: SetData = {
  // ── 1. TRẮC NGHIỆM (từ vựng + ngữ pháp + phát âm/thanh điệu) ──
  mcq: [
    {
      id: 1,
      group: 'Từ vựng',
      question: 'Từ nào sau đây có nghĩa là "quyển sách"?',
      options: [
        { key: 'A', text: 'quyển sách' },
        { key: 'B', text: 'cái bút' },
        { key: 'C', text: 'cái bàn' },
        { key: 'D', text: 'cái ghế' },
        { key: 'E', text: 'cái cốc' },
      ],
      answer: 'A',
      explain: 'Sách → quyển sách.',
    },
    {
      id: 2,
      group: 'Ngữ pháp',
      question: 'Chọn từ đúng: "Tôi ___ học sinh."',
      options: [
        { key: 'A', text: 'là' },
        { key: 'B', text: 'có' },
        { key: 'C', text: 'đi' },
        { key: 'D', text: 'rất' },
        { key: 'E', text: 'và' },
      ],
      answer: 'A',
      explain: 'Câu định nghĩa dùng "là".',
    },
    {
      id: 3,
      group: 'Phát âm – Thanh điệu',
      question: 'Từ nào mang thanh huyền?',
      options: [
        { key: 'A', text: 'má' },
        { key: 'B', text: 'mà' },
        { key: 'C', text: 'mả' },
        { key: 'D', text: 'mã' },
        { key: 'E', text: 'mạ' },
      ],
      answer: 'B',
      explain: 'Dấu huyền ( \` ) – "mà".',
    },
    {
      id: 4,
      group: 'Từ vựng',
      question: '"Buổi sáng" dịch sang tiếng Anh là gì?',
      options: [
        { key: 'A', text: 'morning' },
        { key: 'B', text: 'evening' },
        { key: 'C', text: 'afternoon' },
        { key: 'D', text: 'night' },
        { key: 'E', text: 'noon' },
      ],
      answer: 'A',
    },
    {
      id: 5,
      group: 'Ngữ pháp',
      question: 'Chọn câu đúng:',
      options: [
        { key: 'A', text: 'Tôi học tiếng Việt.' },
        { key: 'B', text: 'Tôi học tiếng Việt không.' },
        { key: 'C', text: 'Tôi tiếng Việt học.' },
        { key: 'D', text: 'Tôi học Việt tiếng.' },
        { key: 'E', text: 'Tôi không học tiếng Việt là.' },
      ],
      answer: 'A',
    },
    {
      id: 6,
      group: 'Phát âm – Thanh điệu',
      question: 'Từ nào có dấu sắc?',
      options: [
        { key: 'A', text: 'bà' },
        { key: 'B', text: 'bá' },
        { key: 'C', text: 'bả' },
        { key: 'D', text: 'bã' },
        { key: 'E', text: 'bạ' },
      ],
      answer: 'B',
    },
    {
      id: 7,
      group: 'Từ vựng',
      question: 'Chọn từ chỉ "người" trong tiếng Việt:',
      options: [
        { key: 'A', text: 'người' },
        { key: 'B', text: 'con' },
        { key: 'C', text: 'cái' },
        { key: 'D', text: 'chiếc' },
        { key: 'E', text: 'quả' },
      ],
      answer: 'A',
    },
    {
      id: 8,
      group: 'Ngữ pháp',
      question: '"Bạn tên là gì?" – câu trả lời phù hợp:',
      options: [
        { key: 'A', text: 'Tôi tên là Nam.' },
        { key: 'B', text: 'Tôi là không tên.' },
        { key: 'C', text: 'Tôi tên gọi Nam.' },
        { key: 'D', text: 'Tên tôi gọi là.' },
        { key: 'E', text: 'Tôi Nam tên.' },
      ],
      answer: 'A',
    },
    {
      id: 9,
      group: 'Phát âm – Thanh điệu',
      question: 'Từ "mẹ" mang thanh gì?',
      options: [
        { key: 'A', text: 'thanh ngang' },
        { key: 'B', text: 'thanh huyền' },
        { key: 'C', text: 'thanh sắc' },
        { key: 'D', text: 'thanh hỏi' },
        { key: 'E', text: 'thanh nặng' },
      ],
      answer: 'E',
    },
    {
      id: 10,
      group: 'Từ vựng',
      question: 'Số "ba" là số mấy?',
      options: [
        { key: 'A', text: '1' },
        { key: 'B', text: '2' },
        { key: 'C', text: '3' },
        { key: 'D', text: '4' },
        { key: 'E', text: '5' },
      ],
      answer: 'C',
    },
  ],

  // ── 2. ĐIỀN TỪ VÀO CHỖ TRỐNG (3 dạng) ──
  fill: [
    // Dạng 1 – kéo thả ô từ vào ô
    {
      id: 1,
      kind: 'drag-bank',
      sentence: 'Tôi ___ tiếng Việt mỗi ngày.',
      answer: 'học',
      bank: ['học', 'ăn', 'ngủ', 'uống'],
    },
    {
      id: 2,
      kind: 'drag-bank',
      sentence: 'Buổi sáng tôi ___ cơm.',
      answer: 'ăn',
      bank: ['học', 'ăn', 'ngủ', 'uống'],
    },
    {
      id: 3,
      kind: 'drag-bank',
      sentence: 'Anh ấy ___ nước.',
      answer: 'uống',
      bank: ['học', 'ăn', 'ngủ', 'uống'],
    },
    {
      id: 4,
      kind: 'drag-bank',
      sentence: 'Buổi tối tôi ___ lúc 10 giờ.',
      answer: 'ngủ',
      bank: ['học', 'ăn', 'ngủ', 'uống'],
    },
    // Dạng 2 – có hình ảnh, gõ từ
    {
      id: 5,
      kind: 'type-image',
      sentence: 'Đây là ___ (nhìn hình và gõ từ).',
      answer: 'sách',
      image: emojiImage('📕', 'Sách'),
      hint: 'Bắt đầu bằng chữ "s"',
    },
    {
      id: 6,
      kind: 'type-image',
      sentence: 'Đây là ___ (nhìn hình và gõ từ).',
      answer: 'bút',
      image: emojiImage('✏️', 'Bút'),
      hint: '3 chữ cái',
    },
    {
      id: 7,
      kind: 'type-image',
      sentence: 'Đây là ___ (nhìn hình và gõ từ).',
      answer: 'bàn',
      image: emojiImage('🪑', 'Bàn'),
      hint: 'Bắt đầu bằng chữ "b"',
    },
    // Dạng 3 – sắp xếp chữ cái thành từ
    {
      id: 8,
      kind: 'letter-order',
      sentence: 'Sắp xếp các chữ cái thành từ chỉ đồ vật trong hình.',
      answer: 'cốc',
      letters: ['c', 'ố', 'c'],
      image: emojiImage('🥛', 'Cốc'),
    },
    {
      id: 9,
      kind: 'letter-order',
      sentence: 'Sắp xếp các chữ cái thành từ đúng.',
      answer: 'nhà',
      letters: ['à', 'n', 'h'],
      image: emojiImage('🏠', 'Nhà'),
    },
    {
      id: 10,
      kind: 'letter-order',
      sentence: 'Sắp xếp các chữ cái thành từ đúng.',
      answer: 'trà',
      letters: ['t', 'r', 'à'],
      image: emojiImage('🍵', 'Trà'),
    },
  ],

  // ── 3. NGỮ PHÁP (4 dạng) ──
  grammar: [
    // Dạng 1 – điền từ (kéo thả)
    {
      id: 1,
      kind: 'drag-fill',
      instruction: 'Kéo từ đúng vào chỗ trống.',
      prompt: 'Tôi ___ tên là Lan.',
      answer: 'có',
      bank: ['có', 'là', 'và', 'nhưng'],
    },
    {
      id: 2,
      kind: 'drag-fill',
      instruction: 'Kéo từ đúng vào chỗ trống.',
      prompt: 'Cô ấy ___ giáo viên.',
      answer: 'là',
      bank: ['có', 'là', 'và', 'của'],
    },
    {
      id: 3,
      kind: 'drag-fill',
      instruction: 'Kéo từ đúng vào chỗ trống.',
      prompt: 'Đây là sách ___ tôi.',
      answer: 'của',
      bank: ['có', 'là', 'của', 'và'],
    },
    // Dạng 2 – viết lại câu
    {
      id: 4,
      kind: 'rewrite',
      instruction: 'Viết lại câu sang dạng phủ định (dùng "không").',
      prompt: 'Tôi học tiếng Việt.',
      answer: 'Tôi không học tiếng Việt.',
    },
    {
      id: 5,
      kind: 'rewrite',
      instruction: 'Viết lại câu sang dạng phủ định (dùng "không").',
      prompt: 'Anh ấy uống cà phê.',
      answer: 'Anh ấy không uống cà phê.',
    },
    {
      id: 6,
      kind: 'rewrite',
      instruction: 'Viết lại câu thành câu hỏi (thêm "không" cuối câu).',
      prompt: 'Bạn là học sinh.',
      answer: 'Bạn là học sinh không?',
      acceptAlso: ['Bạn là học sinh không'],
    },
    // Dạng 3 – sắp xếp câu
    {
      id: 7,
      kind: 'arrange',
      instruction: 'Kéo các từ vào ô để tạo câu đúng.',
      prompt: 'Sắp xếp thành câu hoàn chỉnh.',
      words: ['Tôi', 'tiếng', 'Việt', 'học'],
      answer: 'Tôi học tiếng Việt',
    },
    {
      id: 8,
      kind: 'arrange',
      instruction: 'Kéo các từ vào ô để tạo câu đúng.',
      prompt: 'Sắp xếp thành câu hoàn chỉnh.',
      words: ['Hôm', 'nay', 'trời', 'đẹp'],
      answer: 'Hôm nay trời đẹp',
    },
    // Dạng 4 – nhìn hình sắp xếp câu
    {
      id: 9,
      kind: 'image-arrange',
      instruction: 'Nhìn hình và kéo từ tạo câu đúng.',
      prompt: 'Sắp xếp thành câu mô tả hình.',
      image: emojiImage('🍚', 'Tôi ăn cơm'),
      words: ['Tôi', 'cơm', 'ăn'],
      answer: 'Tôi ăn cơm',
    },
    {
      id: 10,
      kind: 'image-arrange',
      instruction: 'Nhìn hình và kéo từ tạo câu đúng.',
      prompt: 'Sắp xếp thành câu mô tả hình.',
      image: emojiImage('☕', 'Cô ấy uống cà phê'),
      words: ['Cô', 'cà', 'phê', 'ấy', 'uống'],
      answer: 'Cô ấy uống cà phê',
    },
  ],

  // ── 4. HỘI THOẠI (3 dạng) ──
  dialogue: [
    // Dạng 1 – trắc nghiệm
    {
      id: 1,
      kind: 'mcq',
      title: 'Chào hỏi',
      instruction: 'Chọn câu trả lời đúng cho lời chào.',
      lines: [
        { speaker: 'Nam', text: 'Xin chào! Bạn khỏe không?' },
        { speaker: 'Lan', text: '___' },
      ],
      options: [
        { key: 'A', text: 'Mình khỏe, cảm ơn bạn.' },
        { key: 'B', text: 'Mình là sách.' },
        { key: 'C', text: 'Mình ăn cơm.' },
        { key: 'D', text: 'Mình ba tuổi.' },
        { key: 'E', text: 'Mình không phải.' },
      ],
      answer: 'A',
      explain: 'Hỏi thăm sức khoẻ → trả lời "Mình khỏe, cảm ơn bạn."',
    },
    {
      id: 2,
      kind: 'mcq',
      title: 'Giới thiệu',
      instruction: 'Chọn câu trả lời đúng.',
      lines: [
        { speaker: 'Mai', text: 'Bạn tên là gì?' },
        { speaker: 'Tom', text: '___' },
      ],
      options: [
        { key: 'A', text: 'Mình tên là Tom.' },
        { key: 'B', text: 'Mình ở Hà Nội.' },
        { key: 'C', text: 'Mình hai mươi tuổi.' },
        { key: 'D', text: 'Mình thích trà.' },
        { key: 'E', text: 'Mình đang học.' },
      ],
      answer: 'A',
    },
    {
      id: 3,
      kind: 'mcq',
      title: 'Mua hàng',
      instruction: 'Chọn câu trả lời đúng.',
      lines: [
        { speaker: 'Người bán', text: 'Bạn muốn mua gì?' },
        { speaker: 'Khách', text: '___' },
      ],
      options: [
        { key: 'A', text: 'Tôi muốn mua một quyển sách.' },
        { key: 'B', text: 'Tôi đang ngủ.' },
        { key: 'C', text: 'Tôi tên là Hoa.' },
        { key: 'D', text: 'Tôi khỏe.' },
        { key: 'E', text: 'Tôi đến từ Anh.' },
      ],
      answer: 'A',
    },
    {
      id: 4,
      kind: 'mcq',
      title: 'Chỉ đường',
      instruction: 'Chọn câu trả lời đúng.',
      lines: [
        { speaker: 'Du khách', text: 'Xin lỗi, nhà ga ở đâu?' },
        { speaker: 'Người Việt', text: '___' },
      ],
      options: [
        { key: 'A', text: 'Nhà ga ở phía trước.' },
        { key: 'B', text: 'Tôi ăn phở.' },
        { key: 'C', text: 'Hôm nay trời mưa.' },
        { key: 'D', text: 'Tôi ba mươi tuổi.' },
        { key: 'E', text: 'Đây là cái bút.' },
      ],
      answer: 'A',
    },
    // Dạng 2 – sắp xếp hội thoại (kéo cả đoạn vào ô)
    {
      id: 5,
      kind: 'arrange',
      title: 'Hội thoại ở lớp',
      instruction: 'Kéo các đoạn vào ô theo đúng thứ tự.',
      lines: [
        { speaker: 'A', text: 'Xin chào, bạn là học sinh mới à?' },
        { speaker: 'B', text: 'Vâng, mình là học sinh mới.' },
        { speaker: 'A', text: 'Rất vui được gặp bạn.' },
        { speaker: 'B', text: 'Mình cũng rất vui.' },
      ],
      answer: 'Xin chào, bạn là học sinh mới à?|Vâng, mình là học sinh mới.|Rất vui được gặp bạn.|Mình cũng rất vui.',
    },
    {
      id: 6,
      kind: 'arrange',
      title: 'Hội thoại ở quán',
      instruction: 'Kéo các đoạn vào ô theo đúng thứ tự.',
      lines: [
        { speaker: 'A', text: 'Chị ơi, cho tôi một ly cà phê.' },
        { speaker: 'B', text: 'Vâng, anh đợi một chút.' },
        { speaker: 'A', text: 'Bao nhiêu tiền vậy?' },
        { speaker: 'B', text: 'Ba mươi nghìn ạ.' },
      ],
      answer: 'Chị ơi, cho tôi một ly cà phê.|Vâng, anh đợi một chút.|Bao nhiêu tiền vậy?|Ba mươi nghìn ạ.',
    },
    {
      id: 7,
      kind: 'arrange',
      title: 'Hội thoại hỏi thăm',
      instruction: 'Kéo các đoạn vào ô theo đúng thứ tự.',
      lines: [
        { speaker: 'A', text: 'Hôm nay bạn có khoẻ không?' },
        { speaker: 'B', text: 'Mình khoẻ, cảm ơn bạn.' },
        { speaker: 'A', text: 'Bạn đã ăn sáng chưa?' },
        { speaker: 'B', text: 'Mình ăn rồi.' },
      ],
      answer: 'Hôm nay bạn có khoẻ không?|Mình khoẻ, cảm ơn bạn.|Bạn đã ăn sáng chưa?|Mình ăn rồi.',
    },
    // Dạng 3 – điền từ kéo thả
    {
      id: 8,
      kind: 'drag-word',
      title: 'Hội thoại ở trường',
      instruction: 'Kéo từ vào đúng chỗ trống.',
      lines: [
        { speaker: 'A', text: 'Bạn học lớp ___?' },
        { speaker: 'B', text: 'Mình học lớp một.' },
      ],
      bank: ['mấy', 'gì', 'nào', 'sao'],
      blanks: [
        { before: 'Bạn học lớp ', after: '?', answer: 'mấy' },
        { before: 'Mình học lớp ', after: '.', answer: 'một' },
      ],
    },
    {
      id: 9,
      kind: 'drag-word',
      title: 'Hội thoại mua trà',
      instruction: 'Kéo từ vào đúng chỗ trống.',
      lines: [
        { speaker: 'A', text: 'Tôi muốn ___ một cốc trà.' },
        { speaker: 'B', text: 'Vâng, trà ___ ạ.' },
      ],
      bank: ['mua', 'nóng', 'bán', 'lạnh'],
      blanks: [
        { before: 'Tôi muốn ', after: ' một cốc trà.', answer: 'mua' },
        { before: 'Vâng, trà ', after: ' ạ.', answer: 'nóng' },
      ],
    },
    {
      id: 10,
      kind: 'drag-word',
      title: 'Hội thoại hỏi đường',
      instruction: 'Kéo từ vào đúng chỗ trống.',
      lines: [
        { speaker: 'A', text: 'Xin lỗi, bưu điện ___ đâu?' },
        { speaker: 'B', text: 'Bưu điện ở ___ phải.' },
      ],
      bank: ['ở', 'bên', 'từ', 'trong'],
      blanks: [
        { before: 'Xin lỗi, bưu điện ', after: ' đâu?', answer: 'ở' },
        { before: 'Bưu điện ở ', after: ' phải.', answer: 'bên' },
      ],
    },
  ],

  // ── 5. NGHE VÀ ĐIỀN TỪ (3 dạng) ──
  listening: [
    // Dạng 1 – nghe → trắc nghiệm
    {
      id: 1,
      kind: 'listen-mcq',
      audioText: 'Tôi tên là Hoa.',
      instruction: 'Bấm 🔊 để nghe và chọn đáp án đúng.',
      options: [
        { key: 'A', text: 'Người nói tên là Hoa.' },
        { key: 'B', text: 'Người nói tên là Lan.' },
        { key: 'C', text: 'Người nói tên là Mai.' },
        { key: 'D', text: 'Người nói tên là Nam.' },
        { key: 'E', text: 'Người nói tên là Tom.' },
      ],
      answer: 'A',
    },
    {
      id: 2,
      kind: 'listen-mcq',
      audioText: 'Hôm nay tôi ăn phở.',
      instruction: 'Bấm 🔊 để nghe và chọn đáp án đúng.',
      options: [
        { key: 'A', text: 'Hôm nay ăn cơm.' },
        { key: 'B', text: 'Hôm nay ăn phở.' },
        { key: 'C', text: 'Hôm nay ăn bánh mì.' },
        { key: 'D', text: 'Hôm nay ăn cháo.' },
        { key: 'E', text: 'Hôm nay không ăn.' },
      ],
      answer: 'B',
    },
    {
      id: 3,
      kind: 'listen-mcq',
      audioText: 'Trời hôm nay rất đẹp.',
      instruction: 'Bấm 🔊 để nghe và chọn đáp án đúng.',
      options: [
        { key: 'A', text: 'Trời mưa.' },
        { key: 'B', text: 'Trời lạnh.' },
        { key: 'C', text: 'Trời đẹp.' },
        { key: 'D', text: 'Trời nóng.' },
        { key: 'E', text: 'Trời tối.' },
      ],
      answer: 'C',
    },
    {
      id: 4,
      kind: 'listen-mcq',
      audioText: 'Tôi đến từ nước Anh.',
      instruction: 'Bấm 🔊 để nghe và chọn đáp án đúng.',
      options: [
        { key: 'A', text: 'Tôi đến từ nước Anh.' },
        { key: 'B', text: 'Tôi đến từ Việt Nam.' },
        { key: 'C', text: 'Tôi đến từ nước Pháp.' },
        { key: 'D', text: 'Tôi đến từ Nhật Bản.' },
        { key: 'E', text: 'Tôi đến từ Hàn Quốc.' },
      ],
      answer: 'A',
    },
    // Dạng 2 – nghe → tự điền từ
    {
      id: 5,
      kind: 'listen-fill',
      audioText: 'Tôi uống trà mỗi buổi sáng.',
      instruction: 'Bấm 🔊 để nghe và gõ từ còn thiếu.',
      sentence: 'Tôi uống ___ mỗi buổi sáng.',
      answer: 'trà',
    },
    {
      id: 6,
      kind: 'listen-fill',
      audioText: 'Anh ấy đi làm lúc bảy giờ.',
      instruction: 'Bấm 🔊 để nghe và gõ từ còn thiếu.',
      sentence: 'Anh ấy đi làm lúc ___ giờ.',
      answer: 'bảy',
    },
    {
      id: 7,
      kind: 'listen-fill',
      audioText: 'Cô ấy là giáo viên.',
      instruction: 'Bấm 🔊 để nghe và gõ từ còn thiếu.',
      sentence: 'Cô ấy là ___ .',
      answer: 'giáo viên',
    },
    // Dạng 3 – nghe → chọn hình ảnh
    {
      id: 8,
      kind: 'listen-image',
      audioText: 'Cái bàn',
      instruction: 'Bấm 🔊 và chọn hình đúng.',
      images: [
        { id: 'a', src: emojiImage('🪑', 'Bàn'), label: 'Bàn' },
        { id: 'b', src: emojiImage('📕', 'Sách'), label: 'Sách' },
        { id: 'c', src: emojiImage('✏️', 'Bút'), label: 'Bút' },
        { id: 'd', src: emojiImage('🥛', 'Cốc'), label: 'Cốc' },
      ],
      correctImage: 'a',
    },
    {
      id: 9,
      kind: 'listen-image',
      audioText: 'Con mèo',
      instruction: 'Bấm 🔊 và chọn hình đúng.',
      images: [
        { id: 'a', src: emojiImage('🐕', 'Con chó'), label: 'Con chó' },
        { id: 'b', src: emojiImage('🐈', 'Con mèo'), label: 'Con mèo' },
        { id: 'c', src: emojiImage('🐟', 'Con cá'), label: 'Con cá' },
        { id: 'd', src: emojiImage('🐦', 'Con chim'), label: 'Con chim' },
      ],
      correctImage: 'b',
    },
    {
      id: 10,
      kind: 'listen-image',
      audioText: 'Tách cà phê',
      instruction: 'Bấm 🔊 và chọn hình đúng.',
      images: [
        { id: 'a', src: emojiImage('🍵', 'Trà'), label: 'Trà' },
        { id: 'b', src: emojiImage('🥤', 'Nước ngọt'), label: 'Nước ngọt' },
        { id: 'c', src: emojiImage('☕', 'Cà phê'), label: 'Cà phê' },
        { id: 'd', src: emojiImage('🍺', 'Bia'), label: 'Bia' },
      ],
      correctImage: 'c',
    },
  ],
}

// ══════════════════════════════════════════════════════════════
// PHẦN 3 – BÀI 5
// ══════════════════════════════════════════════════════════════
const P3B5: SetData = {
  mcq: [
    {
      id: 1,
      group: 'Từ vựng',
      question: '"Bệnh viện" trong tiếng Anh là gì?',
      options: [
        { key: 'A', text: 'hospital' },
        { key: 'B', text: 'school' },
        { key: 'C', text: 'market' },
        { key: 'D', text: 'station' },
        { key: 'E', text: 'airport' },
      ],
      answer: 'A',
    },
    {
      id: 2,
      group: 'Ngữ pháp',
      question: 'Chọn từ đúng: "Tôi đã ___ xong bài tập."',
      options: [
        { key: 'A', text: 'làm' },
        { key: 'B', text: 'là' },
        { key: 'C', text: 'có' },
        { key: 'D', text: 'đi' },
        { key: 'E', text: 'rất' },
      ],
      answer: 'A',
      explain: '"Làm xong" chỉ hành động đã hoàn tất.',
    },
    {
      id: 3,
      group: 'Phát âm – Thanh điệu',
      question: 'Cặp từ nào KHÁC nghĩa hoàn toàn (không phải biến đổi thanh điệu)?',
      options: [
        { key: 'A', text: 'má – mà' },
        { key: 'B', text: 'bàn – bán' },
        { key: 'C', text: 'mẹ – cha' },
        { key: 'D', text: 'cá – cả' },
        { key: 'E', text: 'tôi – tối' },
      ],
      answer: 'C',
    },
    {
      id: 4,
      group: 'Từ vựng',
      question: 'Chọn từ chỉ nghề nghiệp:',
      options: [
        { key: 'A', text: 'y tá' },
        { key: 'B', text: 'cái ghế' },
        { key: 'C', text: 'bàn học' },
        { key: 'D', text: 'quyển vở' },
        { key: 'E', text: 'con mèo' },
      ],
      answer: 'A',
    },
    {
      id: 5,
      group: 'Ngữ pháp',
      question: 'Câu nào dùng đúng "vì … nên …"?',
      options: [
        { key: 'A', text: 'Vì trời mưa nên tôi ở nhà.' },
        { key: 'B', text: 'Nên trời mưa vì tôi ở nhà.' },
        { key: 'C', text: 'Vì trời mưa nên tôi ở không nhà.' },
        { key: 'D', text: 'Trời mưa vì nên tôi ở nhà.' },
        { key: 'E', text: 'Vì nên trời mưa ở nhà.' },
      ],
      answer: 'A',
      explain: 'Cấu trúc: Vì A nên B.',
    },
    {
      id: 6,
      group: 'Phát âm – Thanh điệu',
      question: 'Từ nào mang thanh ngã?',
      options: [
        { key: 'A', text: 'mã' },
        { key: 'B', text: 'má' },
        { key: 'C', text: 'mà' },
        { key: 'D', text: 'mả' },
        { key: 'E', text: 'mạ' },
      ],
      answer: 'A',
    },
    {
      id: 7,
      group: 'Từ vựng',
      question: '"Đắt quá!" nghĩa là muốn nói về điều gì?',
      options: [
        { key: 'A', text: 'giá cả cao' },
        { key: 'B', text: 'đồ ăn ngon' },
        { key: 'C', text: 'thời tiết đẹp' },
        { key: 'D', text: 'nhà rộng' },
        { key: 'E', text: 'xe nhanh' },
      ],
      answer: 'A',
    },
    {
      id: 8,
      group: 'Ngữ pháp',
      question: 'Chọn câu đúng thì quá khứ:',
      options: [
        { key: 'A', text: 'Hôm qua tôi đã đến Hà Nội.' },
        { key: 'B', text: 'Hôm qua tôi đến đã Hà Nội.' },
        { key: 'C', text: 'Hôm qua đã tôi đến Hà Nội.' },
        { key: 'D', text: 'Tôi đã hôm qua đến Hà Nội.' },
        { key: 'E', text: 'Đã Hà Nội tôi đến hôm qua.' },
      ],
      answer: 'A',
    },
    {
      id: 9,
      group: 'Phát âm – Thanh điệu',
      question: 'Từ "khỏe" mang thanh gì?',
      options: [
        { key: 'A', text: 'thanh ngang' },
        { key: 'B', text: 'thanh hỏi' },
        { key: 'C', text: 'thanh sắc' },
        { key: 'D', text: 'thanh huyền' },
        { key: 'E', text: 'thanh nặng' },
      ],
      answer: 'B',
    },
    {
      id: 10,
      group: 'Từ vựng',
      question: 'Từ trái nghĩa với "nóng" là gì?',
      options: [
        { key: 'A', text: 'lạnh' },
        { key: 'B', text: 'ấm' },
        { key: 'C', text: 'mát' },
        { key: 'D', text: 'cao' },
        { key: 'E', text: 'đẹp' },
      ],
      answer: 'A',
    },
  ],

  fill: [
    {
      id: 1,
      kind: 'drag-bank',
      sentence: 'Hôm qua tôi đã ___ chùa Một Cột.',
      answer: 'thăm',
      bank: ['thăm', 'ăn', 'mua', 'viết'],
    },
    {
      id: 2,
      kind: 'drag-bank',
      sentence: 'Bạn nên uống nhiều ___ mỗi ngày.',
      answer: 'nước',
      bank: ['nước', 'cơm', 'bánh', 'muối'],
    },
    {
      id: 3,
      kind: 'drag-bank',
      sentence: 'Chúng tôi dự định đi Đà Nẵng vào ___ tới.',
      answer: 'tháng',
      bank: ['tháng', 'bàn', 'áo', 'đường'],
    },
    {
      id: 4,
      kind: 'drag-bank',
      sentence: 'Anh ấy nói ___ Việt rất tốt.',
      answer: 'tiếng',
      bank: ['tiếng', 'lời', 'chữ', 'câu'],
    },
    {
      id: 5,
      kind: 'type-image',
      sentence: 'Đây là ___ (nhìn hình và gõ từ).',
      answer: 'máy bay',
      image: emojiImage('✈️', 'Máy bay'),
      hint: 'Phương tiện bay, 2 từ',
    },
    {
      id: 6,
      kind: 'type-image',
      sentence: 'Đây là ___ (nhìn hình và gõ từ).',
      answer: 'bệnh viện',
      image: emojiImage('🏥', 'Bệnh viện'),
      hint: '2 từ, bắt đầu là "bệnh"',
    },
    {
      id: 7,
      kind: 'type-image',
      sentence: 'Đây là ___ (nhìn hình và gõ từ).',
      answer: 'bánh mì',
      image: emojiImage('🥖', 'Bánh mì'),
      hint: '2 từ, món ăn nổi tiếng',
    },
    {
      id: 8,
      kind: 'letter-order',
      sentence: 'Sắp xếp các chữ cái thành từ đúng.',
      answer: 'trường',
      letters: ['ư', 'n', 'ờ', 't', 'g', 'r'],
      image: emojiImage('🏫', 'Trường học'),
    },
    {
      id: 9,
      kind: 'letter-order',
      sentence: 'Sắp xếp các chữ cái thành từ đúng.',
      answer: 'bệnh viện',
      letters: ['v', 'ệ', 'n', 'ệ', 'h', 'b', 'i'],
      image: emojiImage('🏥', 'Bệnh viện'),
    },
    {
      id: 10,
      kind: 'letter-order',
      sentence: 'Sắp xếp các chữ cái thành từ đúng.',
      answer: 'du lịch',
      letters: ['l', 'u', 'ị', 'c', 'd', 'h'],
      image: emojiImage('🧳', 'Du lịch'),
    },
  ],

  grammar: [
    {
      id: 1,
      kind: 'drag-fill',
      instruction: 'Kéo từ đúng vào chỗ trống.',
      prompt: 'Nếu ngày mai trời nắng, chúng tôi ___ đi biển.',
      answer: 'sẽ',
      bank: ['sẽ', 'đã', 'đang', 'vừa'],
    },
    {
      id: 2,
      kind: 'drag-fill',
      instruction: 'Kéo từ đúng vào chỗ trống.',
      prompt: 'Tôi học ở Hà Nội ___ hai năm.',
      answer: 'được',
      bank: ['được', 'bị', 'có', 'nên'],
    },
    {
      id: 3,
      kind: 'drag-fill',
      instruction: 'Kéo từ đúng vào chỗ trống.',
      prompt: 'Vì trời mưa ___ chúng tôi không đi dạo.',
      answer: 'nên',
      bank: ['nên', 'nhưng', 'và', 'hoặc'],
    },
    {
      id: 4,
      kind: 'rewrite',
      instruction: 'Viết lại câu ở dạng phủ định (dùng "không").',
      prompt: 'Tôi đã đến Hà Nội.',
      answer: 'Tôi đã không đến Hà Nội.',
      acceptAlso: ['Tôi không đã đến Hà Nội'],
    },
    {
      id: 5,
      kind: 'rewrite',
      instruction: 'Viết lại câu sang dạng câu hỏi "có … không".',
      prompt: 'Cô ấy là y tá.',
      answer: 'Cô ấy có phải là y tá không?',
      acceptAlso: ['Cô ấy có phải là y tá không'],
    },
    {
      id: 6,
      kind: 'rewrite',
      instruction: 'Viết lại câu, thay "tôi" bằng "anh ấy".',
      prompt: 'Tôi thích ăn phở.',
      answer: 'Anh ấy thích ăn phở.',
    },
    {
      id: 7,
      kind: 'arrange',
      instruction: 'Kéo các từ vào ô để tạo câu đúng.',
      prompt: 'Sắp xếp thành câu hoàn chỉnh.',
      words: ['Tôi', 'đã', 'sống', 'hai', 'năm', 'trong', 'Hà', 'Nội'],
      answer: 'Tôi đã sống trong Hà Nội hai năm',
      acceptAlso: ['Tôi đã sống hai năm trong Hà Nội'],
    },
    {
      id: 8,
      kind: 'arrange',
      instruction: 'Kéo các từ vào ô để tạo câu đúng.',
      prompt: 'Sắp xếp thành câu hoàn chỉnh.',
      words: ['Nếu', 'trời', 'mưa', 'tôi', 'sẽ', 'ở', 'nhà'],
      answer: 'Nếu trời mưa tôi sẽ ở nhà',
    },
    {
      id: 9,
      kind: 'image-arrange',
      instruction: 'Nhìn hình và kéo từ tạo câu đúng.',
      prompt: 'Sắp xếp thành câu mô tả hình.',
      image: emojiImage('🏥', 'Cô ấy làm việc ở bệnh viện'),
      words: ['Cô', 'ấy', 'làm', 'việc', 'ở', 'bệnh', 'viện'],
      answer: 'Cô ấy làm việc ở bệnh viện',
    },
    {
      id: 10,
      kind: 'image-arrange',
      instruction: 'Nhìn hình và kéo từ tạo câu đúng.',
      prompt: 'Sắp xếp thành câu mô tả hình.',
      image: emojiImage('🧳', 'Chúng tôi sẽ đi du lịch Đà Nẵng'),
      words: ['Chúng', 'tôi', 'sẽ', 'đi', 'du', 'lịch', 'Đà', 'Nẵng'],
      answer: 'Chúng tôi sẽ đi du lịch Đà Nẵng',
    },
  ],

  dialogue: [
    {
      id: 1,
      kind: 'mcq',
      title: 'Ở bệnh viện',
      instruction: 'Chọn câu trả lời đúng.',
      lines: [
        { speaker: 'Bác sĩ', text: 'Cháu bị đau ở đâu?' },
        { speaker: 'Bệnh nhân', text: '___' },
      ],
      options: [
        { key: 'A', text: 'Cháu bị đau bụng ạ.' },
        { key: 'B', text: 'Cháu tên là Nam.' },
        { key: 'C', text: 'Cháu đến từ Nhật.' },
        { key: 'D', text: 'Cháu thích trà.' },
        { key: 'E', text: 'Cháu ba mươi tuổi.' },
      ],
      answer: 'A',
    },
    {
      id: 2,
      kind: 'mcq',
      title: 'Đặt vé máy bay',
      instruction: 'Chọn câu trả lời đúng.',
      lines: [
        { speaker: 'Nhân viên', text: 'Anh muốn đi ngày nào?' },
        { speaker: 'Khách', text: '___' },
      ],
      options: [
        { key: 'A', text: 'Tôi muốn đi ngày mai.' },
        { key: 'B', text: 'Tôi muốn ăn cơm.' },
        { key: 'C', text: 'Tôi thích con mèo.' },
        { key: 'D', text: 'Tôi là giáo viên.' },
        { key: 'E', text: 'Tôi ở Hà Nội.' },
      ],
      answer: 'A',
    },
    {
      id: 3,
      kind: 'mcq',
      title: 'Mua vé tàu',
      instruction: 'Chọn câu trả lời đúng.',
      lines: [
        { speaker: 'Người bán vé', text: 'Anh mua mấy vé?' },
        { speaker: 'Khách', text: '___' },
      ],
      options: [
        { key: 'A', text: 'Cho tôi hai vé.' },
        { key: 'B', text: 'Hôm nay trời đẹp.' },
        { key: 'C', text: 'Tôi không khỏe.' },
        { key: 'D', text: 'Tôi đã ăn sáng.' },
        { key: 'E', text: 'Tôi thích đọc sách.' },
      ],
      answer: 'A',
    },
    {
      id: 4,
      kind: 'mcq',
      title: 'Thuê khách sạn',
      instruction: 'Chọn câu trả lời đúng.',
      lines: [
        { speaker: 'Lễ tân', text: 'Anh ở bao nhiêu đêm?' },
        { speaker: 'Khách', text: '___' },
      ],
      options: [
        { key: 'A', text: 'Tôi ở ba đêm.' },
        { key: 'B', text: 'Tôi uống trà.' },
        { key: 'C', text: 'Tôi học tiếng Việt.' },
        { key: 'D', text: 'Tôi có một quyển sách.' },
        { key: 'E', text: 'Tôi đi bộ.' },
      ],
      answer: 'A',
    },
    {
      id: 5,
      kind: 'arrange',
      title: 'Hội thoại ở bệnh viện',
      instruction: 'Kéo các đoạn vào ô theo đúng thứ tự.',
      lines: [
        { speaker: 'A', text: 'Xin chào, tôi cần gặp bác sĩ.' },
        { speaker: 'B', text: 'Vâng, mời anh ngồi chờ.' },
        { speaker: 'A', text: 'Tôi bị đau họng hai ngày nay.' },
        { speaker: 'B', text: 'Anh cần uống thuốc và nghỉ ngơi.' },
      ],
      answer: 'Xin chào, tôi cần gặp bác sĩ.|Vâng, mời anh ngồi chờ.|Tôi bị đau họng hai ngày nay.|Anh cần uống thuốc và nghỉ ngơi.',
    },
    {
      id: 6,
      kind: 'arrange',
      title: 'Hội thoại du lịch',
      instruction: 'Kéo các đoạn vào ô theo đúng thứ tự.',
      lines: [
        { speaker: 'A', text: 'Bạn đã đi Sa Pa bao giờ chưa?' },
        { speaker: 'B', text: 'Chưa, mình chưa đi lần nào.' },
        { speaker: 'A', text: 'Vậy bạn nên đi vào mùa thu.' },
        { speaker: 'B', text: 'Cảm ơn bạn, mình sẽ đi.' },
      ],
      answer: 'Bạn đã đi Sa Pa bao giờ chưa?|Chưa, mình chưa đi lần nào.|Vậy bạn nên đi vào mùa thu.|Cảm ơn bạn, mình sẽ đi.',
    },
    {
      id: 7,
      kind: 'arrange',
      title: 'Hội thoại mua sắm',
      instruction: 'Kéo các đoạn vào ô theo đúng thứ tự.',
      lines: [
        { speaker: 'A', text: 'Cái áo này bao nhiêu tiền?' },
        { speaker: 'B', text: 'Dạ, hai trăm nghìn ạ.' },
        { speaker: 'A', text: 'Đắt quá, bớt cho tôi chút nhé.' },
        { speaker: 'B', text: 'Vâng, một trăm tám mươi nghìn.' },
      ],
      answer: 'Cái áo này bao nhiêu tiền?|Dạ, hai trăm nghìn ạ.|Đắt quá, bớt cho tôi chút nhé.|Vâng, một trăm tám mươi nghìn.',
    },
    {
      id: 8,
      kind: 'drag-word',
      title: 'Hội thoại ở sân bay',
      instruction: 'Kéo từ vào đúng chỗ trống.',
      lines: [
        { speaker: 'A', text: 'Máy bay của tôi bay lúc ___ giờ?' },
        { speaker: 'B', text: 'Dạ, chín giờ sáng ạ.' },
      ],
      bank: ['mấy', 'nào', 'gì', 'sao'],
      blanks: [
        { before: 'Máy bay của tôi bay lúc ', after: ' giờ?', answer: 'mấy' },
        { before: 'Dạ, ', after: ' giờ sáng ạ.', answer: 'chín' },
      ],
    },
    {
      id: 9,
      kind: 'drag-word',
      title: 'Hội thoại đặt phòng',
      instruction: 'Kéo từ vào đúng chỗ trống.',
      lines: [
        { speaker: 'A', text: 'Tôi muốn ___ một phòng đôi.' },
        { speaker: 'B', text: 'Dạ, anh ở ___ đêm?' },
      ],
      bank: ['đặt', 'bao', 'thuê', 'mấy'],
      blanks: [
        { before: 'Tôi muốn ', after: ' một phòng đôi.', answer: 'đặt' },
        { before: 'Dạ, anh ở ', after: ' đêm?', answer: 'bao' },
      ],
    },
    {
      id: 10,
      kind: 'drag-word',
      title: 'Hội thoại chỉ đường',
      instruction: 'Kéo từ vào đúng chỗ trống.',
      lines: [
        { speaker: 'A', text: 'Làm ơn chỉ cho tôi ___ đi nhà thờ.' },
        { speaker: 'B', text: 'Anh đi ___, rồi rẽ phải.' },
      ],
      bank: ['đường', 'thẳng', 'lối', 'ngắn'],
      blanks: [
        { before: 'Làm ơn chỉ cho tôi ', after: ' đi nhà thờ.', answer: 'đường' },
        { before: 'Anh đi ', after: ', rồi rẽ phải.', answer: 'thẳng' },
      ],
    },
  ],

  listening: [
    {
      id: 1,
      kind: 'listen-mcq',
      audioText: 'Cô ấy làm việc ở bệnh viện.',
      instruction: 'Bấm 🔊 để nghe và chọn đáp án đúng.',
      options: [
        { key: 'A', text: 'Cô ấy bị ốm.' },
        { key: 'B', text: 'Cô ấy làm việc ở bệnh viện.' },
        { key: 'C', text: 'Cô ấy ở nhà.' },
        { key: 'D', text: 'Cô ấy đi học.' },
        { key: 'E', text: 'Cô ấy đi du lịch.' },
      ],
      answer: 'B',
    },
    {
      id: 2,
      kind: 'listen-mcq',
      audioText: 'Ngày mai tôi sẽ đi Đà Nẵng.',
      instruction: 'Bấm 🔊 để nghe và chọn đáp án đúng.',
      options: [
        { key: 'A', text: 'Ngày mai tôi sẽ đi Đà Nẵng.' },
        { key: 'B', text: 'Hôm qua tôi đi Huế.' },
        { key: 'C', text: 'Tôi đang ở Sài Gòn.' },
        { key: 'D', text: 'Tôi sẽ ở nhà.' },
        { key: 'E', text: 'Tôi đã về Hà Nội.' },
      ],
      answer: 'A',
    },
    {
      id: 3,
      kind: 'listen-mcq',
      audioText: 'Bạn nên nghỉ ngơi và uống nhiều nước.',
      instruction: 'Bấm 🔊 để nghe và chọn đáp án đúng.',
      options: [
        { key: 'A', text: 'Lời khuyên về sức khoẻ.' },
        { key: 'B', text: 'Lời mời ăn tối.' },
        { key: 'C', text: 'Hỏi đường.' },
        { key: 'D', text: 'Mua vé.' },
        { key: 'E', text: 'Chào tạm biệt.' },
      ],
      answer: 'A',
    },
    {
      id: 4,
      kind: 'listen-mcq',
      audioText: 'Vé tàu đi Huế có giá hai trăm nghìn đồng.',
      instruction: 'Bấm 🔊 để nghe và chọn đáp án đúng.',
      options: [
        { key: 'A', text: 'Vé tàu đi Huế giá 200.000 đồng.' },
        { key: 'B', text: 'Vé xe đi Huế giá 200.000 đồng.' },
        { key: 'C', text: 'Vé tàu đi Đà Nẵng giá 300.000 đồng.' },
        { key: 'D', text: 'Vé máy bay giá 500.000 đồng.' },
        { key: 'E', text: 'Vé vào cửa giá 100.000 đồng.' },
      ],
      answer: 'A',
    },
    {
      id: 5,
      kind: 'listen-fill',
      audioText: 'Tôi muốn đặt một phòng đôi.',
      instruction: 'Bấm 🔊 để nghe và gõ từ còn thiếu.',
      sentence: 'Tôi muốn ___ một phòng đôi.',
      answer: 'đặt',
    },
    {
      id: 6,
      kind: 'listen-fill',
      audioText: 'Chuyến xe khởi hành lúc tám giờ sáng.',
      instruction: 'Bấm 🔊 để nghe và gõ từ còn thiếu.',
      sentence: 'Chuyến xe khởi hành lúc ___ giờ sáng.',
      answer: 'tám',
    },
    {
      id: 7,
      kind: 'listen-fill',
      audioText: 'Mẹ tôi sống ở nông thôn.',
      instruction: 'Bấm 🔊 để nghe và gõ từ còn thiếu.',
      sentence: 'Mẹ tôi sống ở ___ .',
      answer: 'nông thôn',
    },
    {
      id: 8,
      kind: 'listen-image',
      audioText: 'Nhà ga',
      instruction: 'Bấm 🔊 và chọn hình đúng.',
      images: [
        { id: 'a', src: emojiImage('🚉', 'Nhà ga'), label: 'Nhà ga' },
        { id: 'b', src: emojiImage('✈️', 'Sân bay'), label: 'Sân bay' },
        { id: 'c', src: emojiImage('🏥', 'Bệnh viện'), label: 'Bệnh viện' },
        { id: 'd', src: emojiImage('🏫', 'Trường học'), label: 'Trường học' },
      ],
      correctImage: 'a',
    },
    {
      id: 9,
      kind: 'listen-image',
      audioText: 'Tôi đặt vé máy bay',
      instruction: 'Bấm 🔊 và chọn hình đúng.',
      images: [
        { id: 'a', src: emojiImage('🚌', 'Xe buýt'), label: 'Xe buýt' },
        { id: 'b', src: emojiImage('✈️', 'Máy bay'), label: 'Máy bay' },
        { id: 'c', src: emojiImage('🚲', 'Xe đạp'), label: 'Xe đạp' },
        { id: 'd', src: emojiImage('⛵', 'Thuyền'), label: 'Thuyền' },
      ],
      correctImage: 'b',
    },
    {
      id: 10,
      kind: 'listen-image',
      audioText: 'Tôi bị đau đầu',
      instruction: 'Bấm 🔊 và chọn hình đúng.',
      images: [
        { id: 'a', src: emojiImage('🤕', 'Đau đầu'), label: 'Đau đầu' },
        { id: 'b', src: emojiImage('🤧', 'Sổ mũi'), label: 'Sổ mũi' },
        { id: 'c', src: emojiImage('🦷', 'Đau răng'), label: 'Đau răng' },
        { id: 'd', src: emojiImage('🤒', 'Sốt'), label: 'Sốt' },
      ],
      correctImage: 'a',
    },
  ],
}

export const EXERCISE_DATA: Record<string, SetData> = {
  p2b4: P2B4,
  p3b5: P3B5,
}

/** Xuất trực tiếp để dùng trong phan2bai4.tsx và phan3bai5.tsx */
export const P2B4_DATA = P2B4
export const P3B5_DATA = P3B5

