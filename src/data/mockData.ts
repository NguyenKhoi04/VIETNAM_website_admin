// ============================================================
// Mock Data - Schema theo cơ sở dữ liệu hệ thống học tiếng Việt
// ============================================================

// Schema khớp với bảng nguoi_dung trong MySQL
export interface User {
  id_nguoi_dung: number;
  ten_dangnhap: string;
  mat_khau?: string;
  email?: string;
  ho_ten: string;
  lop?: string;
  ngay_tao?: string | Date; // MySQL có thể trả về string hoặc Date object
  trang_thai?: number; // 1 = Hoạt động, 0 = Không hoạt động

}

export interface BaiHoc {
  id: number;
  tieu_de: string;
  mo_ta: string;
  cap_do: "A1" | "A2" | "B1" | "B2" | "C1";
  loai_ky_nang: string;
  thoi_luong: string;
  ngay_tao: string | Date; // MySQL có thể trả về string hoặc Date object
  trang_thai: "active" | "inactive";
}

export interface TuVung {
  id: number;
  tu: string;
  phien_am: string;
  nghia: string;
  cap_do: string;
  chu_de: string;
  vi_du: string;
  trang_thai: "active" | "inactive";
}

export interface NguPhap {
  id: number;
  tieu_de: string;
  mo_ta: string;
  cap_do: string;
  quy_tac: string;
  vi_du: string;
  trang_thai: "active" | "inactive";
}

export interface BaiKiemTra {
  id: number;
  tieu_de: string;
  loai: string;
  thoi_gian: number;
  so_cau: number;
  diem_dat: number;
  cap_do: string;
  trang_thai: "active" | "inactive";
}

export interface KetQua {
  id: number;
  nguoi_dung: string;
  bai_kiem_tra: string;
  diem: number;
  thoi_gian_lam: string;
  ngay_thi: string;
  ket_qua: "Đạt" | "Không đạt";
}

// ===== DATA =====
// Dữ liệu users sẽ được fetch từ API /api/users (bảng nguoi_dung)
// Mảng này chỉ là fallback / placeholder
export const users: User[] = [];

export const baiHocList: BaiHoc[] = [
  {
    id: 1,
    tieu_de: "Chào hỏi cơ bản",
    mo_ta: "Học cách chào hỏi trong tiếng Việt",
    cap_do: "A1",
    loai_ky_nang: "Tập đọc",
    thoi_luong: "20 phút",
    ngay_tao: "2024-01-10",
    trang_thai: "active",
  },
  {
    id: 2,
    tieu_de: "Viết bảng chữ cái",
    mo_ta: "Luyện tập viết các chữ cái tiếng Việt",
    cap_do: "A1",
    loai_ky_nang: "Tập viết",
    thoi_luong: "30 phút",
    ngay_tao: "2024-01-15",
    trang_thai: "active",
  },
  {
    id: 3,
    tieu_de: "Nghe hội thoại hằng ngày",
    mo_ta: "Nghe và hiểu các hội thoại đời thường",
    cap_do: "A2",
    loai_ky_nang: "Nghe hiểu",
    thoi_luong: "25 phút",
    ngay_tao: "2024-01-20",
    trang_thai: "active",
  },
  {
    id: 4,
    tieu_de: "Phát âm thanh điệu",
    mo_ta: "Luyện phát âm 6 thanh điệu tiếng Việt",
    cap_do: "A1",
    loai_ky_nang: "Nói",
    thoi_luong: "35 phút",
    ngay_tao: "2024-02-01",
    trang_thai: "active",
  },
  {
    id: 5,
    tieu_de: "Từ vựng gia đình",
    mo_ta: "Học từ vựng về gia đình và quan hệ họ hàng",
    cap_do: "A1",
    loai_ky_nang: "Từ vựng",
    thoi_luong: "20 phút",
    ngay_tao: "2024-02-10",
    trang_thai: "active",
  },
  {
    id: 6,
    tieu_de: "Câu đơn cơ bản",
    mo_ta: "Cấu trúc câu đơn trong tiếng Việt",
    cap_do: "A2",
    loai_ky_nang: "Ngữ pháp",
    thoi_luong: "40 phút",
    ngay_tao: "2024-02-15",
    trang_thai: "active",
  },
  {
    id: 7,
    tieu_de: "Đọc văn bản ngắn",
    mo_ta: "Đọc và hiểu các đoạn văn ngắn",
    cap_do: "B1",
    loai_ky_nang: "Tập đọc",
    thoi_luong: "30 phút",
    ngay_tao: "2024-03-01",
    trang_thai: "active",
  },
  {
    id: 8,
    tieu_de: "Viết đoạn văn",
    mo_ta: "Luyện tập viết đoạn văn hoàn chỉnh",
    cap_do: "B1",
    loai_ky_nang: "Tập viết",
    thoi_luong: "45 phút",
    ngay_tao: "2024-03-10",
    trang_thai: "inactive",
  },
];

export const tuVungList: TuVung[] = [
  {
    id: 1,
    tu: "xin chào",
    phien_am: "xin tʃào",
    nghia: "Hello / Hi",
    cap_do: "A1",
    chu_de: "Chào hỏi",
    vi_du: "Xin chào, tôi là Lan.",
    trang_thai: "active",
  },
  {
    id: 2,
    tu: "cảm ơn",
    phien_am: "kảm ɤn",
    nghia: "Thank you",
    cap_do: "A1",
    chu_de: "Lịch sự",
    vi_du: "Cảm ơn bạn rất nhiều!",
    trang_thai: "active",
  },
  {
    id: 3,
    tu: "gia đình",
    phien_am: "za ɗiŋ",
    nghia: "Family",
    cap_do: "A1",
    chu_de: "Gia đình",
    vi_du: "Gia đình tôi có 4 người.",
    trang_thai: "active",
  },
  {
    id: 4,
    tu: "học sinh",
    phien_am: "hɔk ʂiŋ",
    nghia: "Student",
    cap_do: "A1",
    chu_de: "Trường học",
    vi_du: "Em ấy là học sinh giỏi.",
    trang_thai: "active",
  },
  {
    id: 5,
    tu: "thú vị",
    phien_am: "tʰú vi",
    nghia: "Interesting",
    cap_do: "A2",
    chu_de: "Cảm xúc",
    vi_du: "Bài học này rất thú vị.",
    trang_thai: "active",
  },
  {
    id: 6,
    tu: "công việc",
    phien_am: "koŋ viək",
    nghia: "Work / Job",
    cap_do: "A2",
    chu_de: "Nghề nghiệp",
    vi_du: "Công việc của anh ấy rất bận.",
    trang_thai: "active",
  },
];

export const nguPhapList: NguPhap[] = [
  {
    id: 1,
    tieu_de: "Câu khẳng định đơn giản",
    mo_ta: "Cấu trúc câu khẳng định cơ bản",
    cap_do: "A1",
    quy_tac: "Chủ ngữ + Vị ngữ + Bổ ngữ",
    vi_du: "Tôi học tiếng Việt.",
    trang_thai: "active",
  },
  {
    id: 2,
    tieu_de: 'Câu phủ định với "không"',
    mo_ta: "Cách phủ định câu trong tiếng Việt",
    cap_do: "A1",
    quy_tac: "Chủ ngữ + không + Vị ngữ",
    vi_du: "Tôi không hiểu.",
    trang_thai: "active",
  },
  {
    id: 3,
    tieu_de: 'Câu hỏi với "có...không"',
    mo_ta: "Đặt câu hỏi dạng yes/no",
    cap_do: "A2",
    quy_tac: "Có + Chủ ngữ + Vị ngữ + không?",
    vi_du: "Bạn có thích cơm không?",
    trang_thai: "active",
  },
  {
    id: 4,
    tieu_de: "Từ chỉ thời gian",
    mo_ta: "Hôm nay, hôm qua, ngày mai...",
    cap_do: "A1",
    quy_tac: "Thời gian + Chủ ngữ + Vị ngữ",
    vi_du: "Hôm nay tôi đi học.",
    trang_thai: "active",
  },
];

export const baiKiemTraList: BaiKiemTra[] = [
  {
    id: 1,
    tieu_de: "Kiểm tra A1 - Bài 1",
    loai: "Trắc nghiệm",
    thoi_gian: 30,
    so_cau: 20,
    diem_dat: 60,
    cap_do: "A1",
    trang_thai: "active",
  },
  {
    id: 2,
    tieu_de: "Kiểm tra Nghe A2",
    loai: "Nghe hiểu",
    thoi_gian: 45,
    so_cau: 15,
    diem_dat: 65,
    cap_do: "A2",
    trang_thai: "active",
  },
  {
    id: 3,
    tieu_de: "Kiểm tra Đọc hiểu B1",
    loai: "Đọc hiểu",
    thoi_gian: 60,
    so_cau: 25,
    diem_dat: 70,
    cap_do: "B1",
    trang_thai: "active",
  },
  {
    id: 4,
    tieu_de: "Bài thi tổng hợp A1-A2",
    loai: "Tổng hợp",
    thoi_gian: 90,
    so_cau: 40,
    diem_dat: 60,
    cap_do: "A2",
    trang_thai: "inactive",
  },
];

export const ketQuaList: KetQua[] = [
  {
    id: 1,
    nguoi_dung: "Nguyễn Thị Lan",
    bai_kiem_tra: "Kiểm tra A1 - Bài 1",
    diem: 85,
    thoi_gian_lam: "24 phút",
    ngay_thi: "2024-04-10",
    ket_qua: "Đạt",
  },
  {
    id: 2,
    nguoi_dung: "Trần Văn Minh",
    bai_kiem_tra: "Kiểm tra Nghe A2",
    diem: 72,
    thoi_gian_lam: "40 phút",
    ngay_thi: "2024-04-11",
    ket_qua: "Đạt",
  },
  {
    id: 3,
    nguoi_dung: "Phạm Đức Cường",
    bai_kiem_tra: "Kiểm tra A1 - Bài 1",
    diem: 45,
    thoi_gian_lam: "28 phút",
    ngay_thi: "2024-04-12",
    ket_qua: "Không đạt",
  },
  {
    id: 4,
    nguoi_dung: "Hoàng Mai Linh",
    bai_kiem_tra: "Kiểm tra Đọc hiểu B1",
    diem: 90,
    thoi_gian_lam: "55 phút",
    ngay_thi: "2024-04-13",
    ket_qua: "Đạt",
  },
  {
    id: 5,
    nguoi_dung: "Đỗ Ngọc Hùng",
    bai_kiem_tra: "Bài thi tổng hợp A1-A2",
    diem: 68,
    thoi_gian_lam: "85 phút",
    ngay_thi: "2024-04-14",
    ket_qua: "Đạt",
  },
];

// ===== SIDEBAR MENU (2 phân vùng) =====
export interface SidebarItem {
  id: string;
  label: string;
  icon: string;
  children?: SidebarItem[];
}

export interface SidebarZone {
  zoneId: string;
  zoneLabel: string;
  zoneIcon: string;
  items: SidebarItem[];
}

export const sidebarZones: SidebarZone[] = [
  // ── CHUNG CHO TẤT CẢ PHÂN VÙNG & HỆ THỐNG / AI ──────────────────────
  {
    zoneId: 'chung',
    zoneLabel: 'Tài khoản, Danh mục & AI',
    zoneIcon: '🎯',
    items: [
      { id: 'dashboard', label: 'Tổng quan', icon: '📊' },
      { id: 'nguoi_dung', label: 'Người dùng ', icon: '👥' },
      { id: 'vaitro', label: 'Vai trò ', icon: '🛡️' },
      // { id: 'nguoi-dung-vai-tro', label: 'Phân quyền người dùng', icon: '🔐' },
      {
        id: 'danh-muc-goc',
        label: 'Danh mục gốc & Vùng miền',
        icon: '🗂️',
        children: [
          { id: 'chuong-trinh', label: 'Chương trình học Tiếng Việt', icon: '🎓' },
          { id: 'lop-hoc', label: 'Lớp học dành cho Học sinh Tiểu học', icon: '🏫' },
          { id: 'ky-nang-he-thong', label: 'Kỹ năng chung ', icon: '🧭' },
          { id: 'tu-vung-vung-mien', label: 'Từ vựng vùng miền', icon: '🗺️' },
        ],
      },
      // {
      //   id: 'ai-ocr-tts',
      //   label: 'Thư viện TTS, AI & OCR',
      //   icon: '🤖',
      //   children: [
      //     { id: 'am-thanh-tts', label: 'Âm thanh TTS ', icon: '🔊' },
      //     { id: 'mau-nhan-dien', label: 'Mẫu nhận diện AI', icon: '🧠' },
      //     { id: 'nhan-dien-hinh-anh', label: 'Nhận diện hình ảnh ', icon: '📷' },
      //     { id: 'yeu-cau-ocr', label: 'Yêu cầu OCR ', icon: '🔍' },
      //   ],
      // },
    ],
  },

  // ── PHÂN VÙNG 1: HỌC SINH TIỂU HỌC ──────────────────────
  {
    zoneId: 'hoc-sinh-tieu-hoc',
    zoneLabel: 'Học sinh tiểu học',
    zoneIcon: '🏫',
    items: [
      {
        id: 'cau-truc-tieu-hoc',
        label: 'Cấu trúc Phần học & Chủ đề',
        icon: '📂',
        children: [
          { id: 'phan-hoc', label: 'Phần học theo lớp', icon: '📑' },
          { id: 'chu-de', label: 'Chủ đề bài học', icon: '🏷️' },
        ],
      },

      // A. Tập đọc
      {
        id: 'tap-doc',
        label: 'A. Tập đọc',
        icon: '📖',
        children: [
          { id: 'bai-doc-list', label: 'Danh sách bài đọc', icon: '📋' },
          { id: 'add-tap-doc',  label: 'Thêm bài tập đọc',  icon: '➕' },

          {
            id: 'tap-doc-phan1',
            label: 'Phần 1 – Đọc âm / từ / câu',
            icon: '🔤',
            children: [
              { id: 'tuanhoc_lop1', label: 'Tuần học Lớp 1 ', icon: '📜' },
              { id: 'baihoc_lop1', label: 'Bài học Lớp 1 P1 ', icon: '📜' },
              { id: 'chu_am_van', label: 'Chữ / Âm / Vần ', icon: '🗣️' },
              { id: 'am-thanh-chu-am', label: 'Âm thanh Chữ / Âm ', icon: '🔉' },
            ],
          },
          {
            id: 'tap-doc-phan2',
            label: 'Phần 2 – Đoạn văn',
            icon: '📄',
            children: [
              { id: 'doan-van',          label: 'Đoạn văn',          icon: '🗒️' },
              { id: 'am-thanh-bai-doc',  label: 'Âm thanh bài đọc ', icon: '🔈' },
              { id: 'tu-kho',            label: 'Từ khó ',            icon: '📌' },
              { id: 'cau-hoi-bai-doc',   label: 'Câu hỏi bài đọc ',  icon: '❓' },
            ],
          },
        ],
      },

      // B. Luyện viết
      {
        id: 'luyen-viet',
        label: 'B. Luyện viết',
        icon: '✏️',
        children: [
          { id: 'luyen-viet-bai', label: 'Bài luyện viết ', icon: '📓' },
          { id: 'luyen-viet-chu', label: 'Chữ & Video viết ', icon: '🖊️' },
        ],
      },

      // C. Chính tả
      {
        id: 'chinh-ta',
        label: 'C. Chính tả Tiểu học',
        icon: '📜',
        children: [
          { id: 'bai-chinh-ta-hs', label: 'Bài chính tả HS ', icon: '🎧' },
          { id: 'ket-qua-chinh-ta-hs', label: 'Kết quả chấm OCR ', icon: '🏅' },
        ],
      },

      // // D. Tiến trình & Ôn tập
      // {
      //   id: 'on-tap',
      //   label: 'D. Tiến trình & Ôn tập',
      //   icon: '🔄',
      //   children: [
      //     { id: 'tien-trinh-hoc-sinh', label: 'Tiến trình học sinh (tien_trinh_hoc_sinh)', icon: '📈' },
      //     { id: 'ket-qua', label: 'Kết quả kiểm tra', icon: '🏆' },
      //   ],
      // },
    ],
  },

  // ── PHÂN VÙNG 2: NGƯỜI NƯỚC NGOÀI ────────────────────────
  {
    zoneId: 'nguoi-nuoc-ngoai',
    zoneLabel: 'Người nước ngoài',
    zoneIcon: '🌏',
    items: [
      { id: 'nnn-tong-quan', label: 'Tổng quan', icon: '📊' },
      { id: 'nnn-chuong-trinh', label: 'Lộ trình học cho người nước ngoài', icon: '🎮' },

      // ── Quản trị trực tiếp các bảng SQL Người nước ngoài ──
      {
        id: 'nnn-bang-sql',
        label: 'Hệ thống chung cho người nước ngoài',
        icon: '🗄️',
        children: [
          { id: 'sql-cau-hoi-nn', label: 'Ngân hàng câu hỏi ', icon: '📝' },
          { id: 'sql-bai-hoc-nn', label: 'Bảng bài học NN ', icon: '📚' },
          { id: 'sql-ky-nang-nn', label: 'Danh mục 6 kỹ năng ngoại ngữ', icon: '🎯' },
          { id: 'sql-baihoc-phatam-p2', label: 'Nội dung Phát âm P2 ', icon: '🗣️' },
          { id: 'sql-baihoc-chude-p3', label: 'Nội dung Chủ đề P3 ', icon: '🌏' },
          { id: 'nnn-phan-bai', label: 'Phần bài học ', icon: '📑' },
          { id: 'sql-bai-tap-ky-nang', label: 'Bài tập kỹ năng ', icon: '🎧' },
          { id: 'sql-tu-vung', label: 'Bảng Từ vựng Việt- Anh', icon: '📖' },
          // { id: 'sql-ket-qua-chinh-ta', label: 'KQ Chính tả NN (ket_qua_chinh_ta)', icon: '✍️' },
          // { id: 'sql-tien-trinh-nn', label: 'Tiến trình học NN (tien_trinh_nguoi_nuoc_ngoai)', icon: '🚀' },
          { id: 'sql-khao-sat-nn', label: 'Khảo sát học viên', icon: '📋' },
        ],
      },

      // ── Phần 1: Ngữ âm và chữ viết ──
      {
        id: 'nnn-phan1-ngu-am',
        label: 'Phần 1: Ngữ âm & Chữ viết',
        icon: '🔤',
        children: [
          { id: 'nnn-p1-roadmap', label: 'Lộ trình Game Duolingo', icon: '🎮' },
          { id: 'nnn-p1-danh-sach', label: 'Danh sách bài học', icon: '📋' },
        ],
      },

      // ── Phần 2: Luyện phát âm ──
      {
        id: 'nnn-phan2-phat-am',
        label: 'Phần 2: Luyện phát âm',
        icon: '🗣️',
        children: [
          { id: 'nnn-p2-roadmap', label: 'Lộ trình Game Duolingo', icon: '🎮' },
          { id: 'nnn-p2-danh-sach', label: 'Danh sách bài học phát âm', icon: '📋' },
          {
            id: 'nnn-phan2-bai4',
            label: 'Bài tập tổng hợp Phần 2 ',
            icon: '📘',
            children: [
              { id: 'nnn-p2b4-full',         label: 'Tất cả câu hỏi',   icon: '📖' },
              { id: 'nnn-p2b4-trac-nghiem',  label: 'Trắc nghiệm',      icon: '🔡' },
              { id: 'nnn-p2b4-dien-tu',      label: 'Điền từ',          icon: '✏️' },
              { id: 'nnn-p2b4-ngu-phap',     label: 'Ngữ pháp',         icon: '📋' },
              { id: 'nnn-p2b4-hoi-thoai',    label: 'Hội thoại',        icon: '💬' },
              { id: 'nnn-p2b4-nghe',         label: 'Nghe & Điền từ',   icon: '🎧' },
            ],
          },
        ],
      },

      // ── Phần 3: Bài học theo chủ đề ──
      {
        id: 'nnn-phan3-chu-de',
        label: 'Phần 3: Bài theo chủ đề',
        icon: '🎯',
        children: [
          { id: 'nnn-p3-roadmap', label: 'Lộ trình Game Duolingo', icon: '🎮' },
          { id: 'nnn-p3-danh-sach', label: 'Danh sách chủ đề ', icon: '📑' },
          {
            id: 'nnn-phan3-bai5',
            label: 'Bài tập tổng hợp Phần 3 (C005)',
            icon: '📗',
            children: [
              { id: 'nnn-p3b5-full',         label: 'Tất cả câu hỏi',   icon: '📖' },
              { id: 'nnn-p3b5-trac-nghiem',  label: 'Trắc nghiệm',      icon: '🔡' },
              { id: 'nnn-p3b5-dien-tu',      label: 'Điền từ',          icon: '✏️' },
              { id: 'nnn-p3b5-ngu-phap',     label: 'Ngữ pháp',         icon: '📋' },
              { id: 'nnn-p3b5-hoi-thoai',    label: 'Hội thoại',        icon: '💬' },
              { id: 'nnn-p3b5-nghe',         label: 'Nghe & Điền từ',   icon: '🎧' },
            ],
          },
        ],
      },

      // ── Quản lý nội dung bổ trợ ──
      { id: 'nnn-tu-vung',  label: 'Quản lý Từ vựng',  icon: '🔤' },
      { id: 'nnn-ngu-phap', label: 'Quản lý Ngữ pháp', icon: '📋' },
      // { id: 'nnn-ket-qua',  label: 'Kết quả học tập',  icon: '🏆' },
    ],
  },
];

// Legacy flat menu (dùng để không phá vỡ code cũ tạm thời)
export const sidebarMenu: SidebarItem[] = sidebarZones.flatMap(z => z.items);


// ===== STATS =====
export const dashboardStats = [
  { icon: "👥", value: "1,248", label: "Học viên" },
  { icon: "📚", value: "86", label: "Bài học" },
  { icon: "🔤", value: "3,540", label: "Từ vựng" },
  { icon: "📝", value: "24", label: "Bài kiểm tra" },
  { icon: "🏆", value: "5,621", label: "Lượt thi" },
  { icon: "📊", value: "78%", label: "Tỷ lệ đạt" },
];
