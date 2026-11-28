# TỔNG HỢP PHÂN TÍCH HỆ THỐNG & THIẾT KẾ UML (PHÂN HỆ QUẢN TRỊ & CSDL TRUNG TÂM)

- **Tên đề tài:** Xây dựng ứng dụng Luyện viết chính tả và Tập đọc Tiếng Việt
- **Phân hệ quét mã nguồn:** Website Quản trị & Backend API Trung tâm (`VIETNAM_website_admin`)
- **Cơ sở dữ liệu MySQL:** `luyenviet_chinhta_vn_1thang10` (**39 bảng dữ liệu**)
- **Đối tượng hệ thống (3 Tác nhân chính):**
  1. **User Học sinh tiểu học (`hoc_sinh_tieu_hoc`):** Học sinh từ Lớp 1 đến Lớp 3.
  2. **User Người nước ngoài (`nguoi_nuoc_ngoai`):** Người nước ngoài học Tiếng Việt trình độ A1 (có mở rộng lộ trình lên A2).
  3. **Quản trị viên (`Admin`):** Người vận hành hệ thống trên Website Quản trị (`VIETNAM_website_admin`).

---

## TỔNG QUAN KIẾN TRÚC KỸ THUẬT TRONG `VIETNAM_website_admin`

| Thành phần | Công nghệ & Thư viện | Đường dẫn chính trong dự án | Vai trò trong hệ thống |
| :--- | :--- | :--- | :--- |
| **Frontend Admin** | React 18, TypeScript 5, Vite 5, React Router DOM v6, CSS tùy biến | `src/App.tsx`, `src/pages/`, `src/components/` | Giao diện quản trị toàn diện theo 3 phân vùng: Hệ thống & AI, Học sinh tiểu học, Người nước ngoài |
| **Bộ quản trị SQL động** | `SqlTableManager` (CRUD + FK Lookup + JSON Formatter + Media Upload) | `src/components/SqlTableManager.tsx` | Giao tiếp trực tiếp với toàn bộ 39 bảng MySQL, hỗ trợ lọc khóa ngoại, xem trước ảnh/audio/video, định dạng JSON |
| **Quản lý phiên bảo mật** | `sessionStorage` + Navigation Timing + `bfcache` Guard | `src/utils/authSession.ts`, `src/pages/DangNhap.tsx` | Giữ phiên khi F5 làm việc, tự động hủy phiên và bắt buộc đăng nhập lại khi đóng tab hoặc truy cập lại từ bên ngoài |
| **Backend REST API** | Node.js, Express, `mysql2` (Pool `utf8mb4`), `multer`, `cors` | `backend/server.js` (Cổng `5000`) | Cung cấp API xác thực, thống kê Dashboard, upload đa phương tiện (`/uploads`) và REST API chuyên biệt + `/api/sql/:table` |
| **CSDL & Seed Data** | MySQL (`luyenviet_chinhta_vn_1thang10`) | `backend/seed_data_nnn.sql`, `SQL_TABLES_CONFIG` | Lưu trữ đồng bộ dữ liệu người dùng, học liệu Tiểu học (Lớp 1–3), học liệu Người nước ngoài (A1–A2), TTS, AI nhận diện ảnh và OCR |

---

# PHẦN 1: LIỆT KÊ ĐẦY ĐỦ CÁC CHỨC NĂNG CHO 2 ĐỐI TƯỢNG USER VÀ ADMIN

> **Lưu ý kiến trúc:** Thư mục `VIETNAM_website_admin` vừa là **Ứng dụng Web Quản trị dành cho Admin**, vừa chứa **Backend Server (`backend/server.js`) và cấu trúc 39 bảng CSDL trung tâm** phục vụ trực tiếp toàn bộ nghiệp vụ học tập của **User Học sinh tiểu học (Lớp 1–3)** và **User Người nước ngoài (Trình độ A1)**. Dưới đây liệt kê đầy đủ chức năng của cả 3 đối tượng dựa trên toàn bộ mã nguồn, API và bảng dữ liệu đã quét.

---

## 1.1. Chức năng dành cho Đối tượng 1: User Học sinh Tiểu học (Từ Lớp 1 đến Lớp 3)

*(Được phản ánh và cung cấp dữ liệu trực tiếp qua các bảng SQL phân vùng Tiểu học & AI/OCR trong `backend/server.js` và `src/pages/tieu_hoc/`, `src/pages/tapdoc/`)*

### A. Nhóm chức năng Tài khoản & Chọn Chương trình học
1. **Đăng ký / Đăng nhập tài khoản:** Đăng nhập bằng tên đăng nhập & mật khẩu hoặc tài khoản mạng xã hội (`nguon_dang_nhap`, `social_id`), lưu phiên thiết bị (`phien_dang_nhap`).
2. **Chọn vai trò & khối lớp học tập:** Chọn đối tượng `Học sinh tiểu học`, chọn khối lớp (**Lớp 1, Lớp 2, Lớp 3** - bảng `lop_hoc`, `chuong_trinh`) và thiết lập vùng miền phát âm/từ vựng (`vung_mien`: Bắc – Trung – Nam).
3. **Xem danh mục kỹ năng theo khối lớp:** Truy cập các kỹ năng Tập đọc, Tập viết, Chính tả, Ôn tập tương ứng từng khối lớp (`/api/classes`, `/api/program-name`, `/api/skills`, bảng `ky_nang`, `phan_hoc`).

### B. Nhóm chức năng Tập đọc Tiếng Việt (Chia làm 2 Phần học - Bảng `phan_hoc`)
4. **Tập đọc Phần 1 – Đọc âm, từ, câu (Trọng tâm Lớp 1 - 35 tuần học):**
   - Chọn tuần học theo lộ trình từ Tuần 1 đến Tuần 35 kèm hình minh họa (`tuan_hoc_lop1`, `/api/tuan-hoc-lop-1`).
   - Chọn bài học chữ cái, âm, vần trong tuần (`bai_hoc_lop1_phan1`, `/api/baihoc-lop1`).
   - Luyện đọc từng **Chữ cái đơn / Âm / Vần / Từ / Câu ứng dụng** với 4 kiểu bố cục hiển thị trực quan (`kieu_hien_thi` 1→4: *3 ô + Loa*, *2 cột × 2 hàng + Loa*, *Chữ ghép + Loa*, *Nhiều đoạn ngắn mỗi đoạn 1 loa*) (`chu_am_van`, `/api/chu-am-van`).
   - Luyện đọc theo 2 phương thức: **Đọc trơn (đọc chữ thẳng)** và **Đọc đánh vần** (tách âm đầu – vần – thanh điệu – tiếng, ví dụ: `bờ - a - ba`) kèm nhận biết 6 thanh điệu (`cach_doc`, `cach_doc_danh_van`, `thanh_dieu`).
   - Nghe âm thanh phát âm mẫu theo 3 chế độ: *Đọc chính (`doc_chinh`)*, *Đánh vần (`danh_van`)* và *Câu luyện tập (`cau_luyen_tap`)* (`am_thanh_chu_am`).
5. **Tập đọc Phần 2 – Đọc đoạn văn & Bài tập đọc (Lớp 1, Lớp 2, Lớp 3):**
   - Chọn bài tập đọc theo Khối lớp (1, 2, 3), Chủ đề và Tuần học (`chu_de`, `bai_doc`, `/api/bai-doc`).
   - **Chế độ học 1 – Nghe đọc mẫu toàn bài (`che_do_hoc = 1`):** Xem toàn văn bài đọc, hình minh họa, tên tác giả và nghe file audio đọc mẫu toàn bài (`am_thanh_bai_doc` loại `toan_bai`).
   - **Chế độ học 2 – Hiểu từ khó & Phương ngữ vùng miền (`che_do_hoc = 2`):** Xem các từ khó được đánh dấu nổi bật trong bài đọc, xem giải nghĩa chi tiết, nghe audio phát âm từ khó và đối chiếu từ đồng nghĩa 3 miền Bắc – Trung – Nam (`tu_kho`, `tu_vung_vung_mien`, `/api/tu-kho`).
   - **Chế độ học 3 – Luyện đọc theo mẫu từng đoạn (`che_do_hoc = 3`):** Chia bài đọc thành từng đoạn văn nhỏ (`doan_van`, `/api/doan-van`), nghe audio mẫu từng đoạn (`am_thanh_bai_doc` loại `doan`) và tập đọc theo.
   - **Trả lời câu hỏi tìm hiểu bài đọc:** Đọc và nghe câu hỏi đọc hiểu cuối bài (`am_thanh_cau`), đối chiếu đáp án gợi ý chuẩn và nghe audio giải đáp (`cau_hoi_bai_doc`, `/api/cau-hoi-bai-doc`).

### C. Nhóm chức năng Luyện viết Chữ Tiếng Việt
6. **Chọn bài luyện viết theo lớp & tuần:** Xem danh sách bài luyện viết nét cơ bản, chữ cái thường, chữ hoa, từ ghép và câu ứng dụng theo từng khối lớp 1, 2, 3 (`bai_luyen_viet`).
7. **Xem Video mô phỏng nét viết chuẩn tiểu học:** Xem hướng dẫn thứ tự đưa bút, độ cao con chữ và video mô phỏng nét viết từng chữ/từ (`chu_luyen_viet` – `duong_dan_video`, `ma_key`).

### D. Nhóm chức năng Luyện viết Chính tả & Chấm điểm AI OCR qua Camera
8. **Làm bài Chính tả Nghe – Viết / Nhớ – Viết:** Chọn đề bài chính tả theo khối lớp và tuần học, đọc hướng dẫn và nghe file audio đọc mẫu đề bài chính tả (`bai_chinh_ta_hs` – `file_audio_mau`, `de_bai_goc`).
9. **Chụp ảnh vở viết tay nộp bài & Chấm chính tả tự động bằng AI OCR:**
   - Học sinh viết bài chính tả ra vở, chụp ảnh bài làm tải lên hệ thống (`duong_dan_anh_goc`).
   - Hệ thống trích xuất chữ viết tay bằng OCR (`van_ban_ocr`), so khớp với đề bài gốc (`de_bai_goc`), thống kê tổng số từ sai (`tong_tu_sai`), liệt kê chi tiết từng lỗi sai (`chi_tiet_loi` dạng JSON), xuất **ảnh khoanh vùng lỗi sai trực tiếp trên trang vở** (`duong_dan_anh_khoanh_loi`) và chấm điểm thang 10 (`diem_so`) (`ket_qua_chinh_ta_hs`).

### E. Nhóm chức năng Bổ trợ AI Nhận diện Hình ảnh, Quét chữ OCR – TTS & Theo dõi Tiến trình
10. **AI Nhận diện vật thể xung quanh sang chữ viết & giọng đọc:** Chụp ảnh đồ vật, con vật, thực vật, chữ cái xung quanh (`loai_doi_tuong`: `hoc_sinh_lop1`, `hoc_sinh_lop2`, `hoc_sinh_lop3`) để AI nhận diện ra tên Tiếng Việt, chữ mẫu luyện viết và phát âm thanh chuẩn (`nhan_dien_hinh_anh`, `mau_nhan_dien`).
11. **Quét văn bản OCR & Đọc thành tiếng (TTS):** Chụp ảnh trang sách/văn bản Tiếng Việt để trích xuất thành chữ viết (`van_ban_nhan`) và nghe giọng đọc tự động Text-To-Speech (`yeu_cau_ocr`, `am_thanh_tts`).
12. **Theo dõi tiến trình học tập & Ôn tập kỹ năng:** Lưu và xem trạng thái học tập (`chua_bat_dau`, `dang_hoc`, `hoan_thanh`) cho từng loại bài (`doc_am_tu_cau`, `doan_van`, `luyen_viet`) và chế độ học đã đạt (`tien_trinh_hoc_sinh`).

---

## 1.2. Chức năng dành cho Đối tượng 2: User Người nước ngoài học Tiếng Việt (Trình độ A1, mở rộng A2)

*(Được phản ánh và cung cấp dữ liệu trực tiếp qua các bảng SQL phân vùng Người nước ngoài & các module trong `src/pages/nguoi_nuoc_ngoai/`, `backend/server.js`, `backend/seed_data_nnn.sql`)*

### A. Nhóm chức năng Tài khoản & Khảo sát Cá nhân hóa Đầu vào
1. **Đăng ký / Đăng nhập đa phương thức:** Đăng nhập tài khoản cá nhân hoặc Social Login, gán vai trò `nguoi_nuoc_ngoai` (`nguoi_dung`, `nguoi_dung_vai_tro`, `phien_dang_nhap`).
2. **Thực hiện Khảo sát đầu vào (Onboarding Survey):** Khai báo độ tuổi (`do_tuoi`), ngôn ngữ mẹ đẻ (`ngon_ngu_me`), các ngôn ngữ khác (`ngon_ngu_khac`), trình độ Tiếng Việt hiện tại (`beginner`, `elementary`...), lý do học, mục tiêu học tập, thời gian luyện mỗi ngày (phút) và phong cách học tập để hệ thống gợi ý lộ trình A1 phù hợp (`khao_sat_nguoi_nuoc_ngoai`).

### B. Nhóm chức năng Học theo Lộ trình 3 Phần (Thiết kế Game Leo núi Duolingo)
3. **Trải nghiệm Lộ trình học dạng Dây Leo Núi Ziczac (Mountain Climbing Roadmap):** Học tuần tự từ Chân núi (Base Camp 0m) qua 4 trạm bài học uốn lượn đến Đỉnh núi (Cúp Vàng Bài tập tổng hợp) trên 3 Phần học chuẩn CEFR A1–A2 (`bai_hoc_nn` với tọa độ `roadmap_x`, `roadmap_y`):
   - **Phần 1 – Ngữ âm và Chữ viết (`ngu_am` - A1):** Học bảng 29 chữ cái Tiếng Việt, phụ âm đầu & cách ghép vần, 6 thanh điệu & quy tắc đặt dấu thanh, quy tắc chính tả (`c/k/q`, `g/gh`, `ng/ngh`) và viết hoa.
   - **Phần 2 – Luyện phát âm (`phat_am` - A1):** Luyện khẩu hình nguyên âm đơn/đôi, phụ âm đơn/kép dễ nhầm (`tr/ch`, `d/đ`, `s/x`), hệ thống 6 thanh điệu (đặc biệt Hỏi – Ngã) và vần ghép/phụ âm cuối (`baihoc_phatam_phan2`).
   - **Phần 3 – Bài học giao tiếp theo Chủ đề (`chu_de` - A1/A2):** Học Tiếng Việt giao tiếp thực tế qua các chủ đề Chào hỏi & làm quen, Quê quán & quốc tịch, Nghề nghiệp, Gia đình, Thời gian, Mua sắm & giá cả, Ẩm thực, Giao thông & chỉ đường, Du lịch & khách sạn (`baihoc_chude_phan3`).
4. **Học chi tiết từng Phần nội dung nhỏ trong Bài học:** Xem lý thuyết song ngữ Việt – Anh chia theo từng Part (Part 1, Part 2, Part 3, Part 4...) kèm mẹo phát âm và bài kiểm tra nhanh Quick Quiz (`phan_bai_nn`, `/api/phan-bai-nn`).

### C. Nhóm chức năng Rèn luyện 6 Kỹ năng Thành phần trong mỗi Bài học
5. **Luyện tập 6 Kỹ năng cốt lõi cho từng bài học (`ky_nang_nn`, `bai_tap_ky_nang`, `SixSkillsManagerModal.tsx`):**
   - **Kỹ năng 1 – Phát âm (`1. Phát âm`):** Gồm 3 tiểu mục: *1.1. Tập phát âm*, *1.2. Tập ghép & đọc tổ hợp âm*, *1.3. Thanh điệu* kèm phiên âm IPA và audio mẫu.
   - **Kỹ năng 2 – Nghe và lặp lại (`2. Nghe và lặp lại`):** Nghe âm/câu mẫu người bản xứ, lặp lại theo nhịp và kiểm tra phát âm.
   - **Kỹ năng 3 – Tập đọc (`3. Tập đọc`):** Gồm 2 tiểu mục: *3.1. Đọc các chữ & từ vựng*, *3.2. Tập đối thoại giao tiếp thực tế*.
   - **Kỹ năng 4 – Ngữ pháp (`4. Ngữ pháp`):** Nắm vững cấu trúc mẫu câu A1 (`Chủ ngữ + là + ...`, phủ định `không`, nghi vấn `có... không?`, sở hữu `của`...), quy tắc và câu ví dụ.
   - **Kỹ năng 5 – Nhận diện và thay thế (`5. Nhận diện & thay thế`):** Nhận diện từ loại, thay thế từ vựng/đại từ xưng hô vào khung câu mẫu theo ngữ cảnh giao tiếp.
   - **Kỹ năng 6 – Viết chính tả (`6. Viết chính tả`):** Điền chữ cái/dấu thanh còn thiếu, nghe audio và gõ lại câu/từ Tiếng Việt có dấu chính xác, lưu lịch sử đúng/sai (`ket_qua_chinh_ta`, `/api/ket-qua-chinh-ta`).

### D. Nhóm chức năng Từ vựng Song ngữ, Ngữ pháp & Bài tập Tổng hợp 5 Dạng
6. **Tra cứu và học Từ vựng Tiếng Việt – Tiếng Anh & Phương ngữ 3 miền:** Học từ vựng theo bài/chủ đề kèm từ loại (`N`, `V`, `ADJ`, `ADV`), phiên âm, nghĩa tiếng Anh (`nghia_en`), hình minh họa, audio phát âm và đối chiếu phương ngữ Bắc – Trung – Nam (`tu_vung`, `tu_vung_vung_mien`, `/api/tu-vung`).
7. **Làm Bài tập Tổng hợp cuối phần (50 câu / bộ đề – 5 dạng bài tương tác - `cau_hoi_nn`, `/api/cau-hoi-nn`):**
   - **Dạng 1 – Trắc nghiệm (`trac_nghiem`):** Chọn đáp án đúng A/B/C/D/E về Từ vựng, Ngữ pháp, Phát âm – Thanh điệu kèm giải thích.
   - **Dạng 2 – Điền từ vào chỗ trống (`dien_tu`):** Gồm 3 kiểu tương tác: *Kéo thả từ từ ngân hàng từ (`drag-bank`)*, *Xem hình ảnh gõ từ (`type-image`)*, *Sắp xếp các chữ cái xáo trộn thành từ có dấu (`letter-order`)*.
   - **Dạng 3 – Ngữ pháp ứng dụng (`ngu_phap`):** Gồm *Kéo từ điền khuyết (`drag-fill`)*, *Viết lại câu theo yêu cầu phủ định/nghi vấn (`rewrite`)*, *Sắp xếp từ xáo trộn thành câu hoàn chỉnh (`arrange` / `image-arrange`)*.
   - **Dạng 4 – Hội thoại giao tiếp (`hoi_thoai`):** Gồm *Chọn câu đáp phù hợp tình huống (`mcq`)*, *Kéo sắp xếp thứ tự lượt lời hội thoại (`arrange`)*, *Điền từ khuyết trong đoạn hội thoại (`drag-word`)*.
   - **Dạng 5 – Nghe hiểu & Điền từ (`nghe_dien_tu`):** Nghe audio / TTS Tiếng Việt và thực hiện *Nghe chọn đáp án đúng (`listen-mcq`)*, *Nghe gõ từ còn thiếu (`listen-fill`)*, *Nghe chọn hình ảnh đúng (`listen-image`)*.

### E. Nhóm chức năng AI Nhận diện Ảnh, OCR Đọc Chữ & Theo dõi Kết quả
8. **AI Nhận diện vật thể song ngữ Việt – Anh:** Chụp ảnh đồ vật/món ăn/biển báo thực tế để nhận diện tên Tiếng Việt + tên Tiếng Anh (`ten_tv`, `ten_en`), nghe phát âm cả 2 ngôn ngữ (`am_thanh_tv`, `am_thanh_en`) và xem chữ viết Tiếng Việt (`nhan_dien_hinh_anh`).
9. **Quét ảnh văn bản Tiếng Việt (OCR) & Nghe phát âm TTS:** Tải/chụp ảnh thực đơn, biển hiệu, tài liệu Tiếng Việt để trích xuất văn bản OCR và chuyển thành giọng đọc TTS (`yeu_cau_ocr`, `am_thanh_tts`).
10. **Xem Kết quả học tập & Tiến trình Lộ trình:** Xem điểm số từng kỹ năng, tỷ lệ phần trăm hoàn thành (đạt ≥ 80% để hoàn thành chặng), số lần luyện tập và trạng thái mở khóa các trạm trên bản đồ (`tien_trinh_nguoi_nuoc_ngoai`, `ket_qua_chinh_ta`).

---

## 1.3. Chức năng dành cho Đối tượng 3: Quản trị viên (Admin) trên `VIETNAM_website_admin`

*(Được hiện thực hóa đầy đủ 100% trên giao diện Web Admin React + Backend Express trong thư mục `VIETNAM_website_admin`)*

### A. Nhóm chức năng Xác thực, Tổng quan Hệ thống, Tài khoản & Danh mục gốc
1. **Đăng nhập & Quản lý phiên bảo mật Admin (`DangNhap.tsx`, `authSession.ts`, `App.tsx`):**
   - Xác thực tài khoản qua `POST /api/login`, kiểm tra khóa tài khoản (`trang_thai = 0` trả về `403`).
   - Tự động bảo vệ tất cả route (`ProtectedRoute`), ẩn/hiện mật khẩu, xóa phiên cũ khi ra màn hình đăng nhập, duy trì phiên khi F5 nhưng buộc xác thực lại khi đóng tab hoặc truy cập mới.
   - Đăng xuất an toàn từ thanh `Header.tsx`.
2. **Xem Bảng điều khiển Tổng quan Hệ thống (`TrangChu.tsx` - Dashboard):**
   - Đồng bộ thống kê số lượng bản ghi thời gian thực trực tiếp từ MySQL (`GET /api/dashboard-stats`): Tổng người dùng, Bài đọc Tiểu học, Bài học Người nước ngoài, Từ vựng, Câu hỏi NN, Từ vựng vùng miền, Bài chính tả HS, Bài luyện viết.
   - Xem biểu đồ phân bố bài học theo 6 nhóm kỹ năng và danh sách kết quả kiểm tra gần đây.
3. **Quản lý Người dùng (`src/pages/user/nguoidung.tsx` - `/api/users` - Bảng `nguoi_dung`):**
   - Xem danh sách phân trang, tìm kiếm theo họ tên, bật/tắt hiển thị mật khẩu từng dòng, xem chi tiết, thêm mới, cập nhật thông tin, gán vai trò và khóa/mở khóa tài khoản, xóa người dùng (xóa liên kết vai trò trước khi xóa tài khoản).
4. **Quản lý Vai trò (`src/pages/user/vaitro.tsx` - `/api/roles` - Bảng `vai_tro`):**
   - Xem danh sách, tìm kiếm theo tên Việt/Anh, xem chi tiết, thêm mới, chỉnh sửa, xóa vai trò (`ma`, `ten_vn`, `ten_en`, `icon`).
5. **Quản lý Phân quyền Người dùng – Vai trò (`NguoiDungVaiTroPage.tsx` - Bảng `nguoi_dung_vai_tro`):**
   - Lọc theo vai trò, gán/thay đổi/thu hồi liên kết giữa người dùng và vai trò hệ thống.
6. **Quản lý Phiên đăng nhập (`PhienDangNhapPage.tsx` - Bảng `phien_dang_nhap`):**
   - Giám sát JWT/Session token, thiết bị, hệ điều hành, địa chỉ IP, thời điểm tạo/hết hạn và thu hồi/vô hiệu hóa phiên đang hoạt động (`con_hoat_dong`).
7. **Quản lý Danh mục gốc & Từ điển Vùng miền:**
   - **Quản lý Chương trình học (`ChuongTrinhPage.tsx` - Bảng `chuong_trinh`):** CRUD chương trình đào tạo theo đối tượng (`hoc_sinh_tieu_hoc`, `nguoi_nuoc_ngoai`), khối lớp, ảnh bìa, trạng thái đóng/mở.
   - **Quản lý Lớp học (`LopHocPage.tsx` - Bảng `lop_hoc`):** CRUD danh mục khối lớp (Lớp 1, Lớp 2, Lớp 3).
   - **Quản lý Kỹ năng hệ thống (`KyNangPage.tsx` - Bảng `ky_nang`):** CRUD mã kỹ năng, tên kỹ năng, mô tả, icon, khối lớp áp dụng, đường dẫn màn hình (`url_link`).
   - **Quản lý Từ điển Từ vựng Vùng miền (`TuVungVungMienPage.tsx` - Bảng `tu_vung_vung_mien`):** CRUD bảng đối chiếu phương ngữ 3 miền Bắc – Trung – Nam, từ đồng nghĩa khác và ghi chú ngữ cảnh theo danh mục (Gia đình, Ẩm thực, Đồ vật, Động vật, Tự nhiên, Giao tiếp).

### B. Nhóm chức năng Quản trị Thư viện TTS, AI Nhận diện Hình ảnh & OCR
8. **Quản lý Thư viện Âm thanh TTS (`AmThanhTtsPage.tsx` - Bảng `am_thanh_tts`):**
   - Quản lý kho audio phát âm toàn hệ thống (`ma_key`, `van_ban_goc`, ngôn ngữ `vi/en`, giọng đọc, định dạng `wav/mp3/ogg`, nguồn tạo `tts_api/thu_am/upload`), nghe thử trực tiếp và upload file mới.
9. **Quản lý Thư viện Mẫu nhận diện AI (`MauNhanDienPage.tsx` - Bảng `mau_nhan_dien`):**
   - CRUD mẫu chuẩn cho AI nhận diện theo loại (`chu_cai`, `con_vat`, `do_vat`, `thuc_vat`, `nguoi`, `khac`), gắn JSON tags từ khóa nhận diện, liên kết từ vựng vùng miền, liên kết chữ/âm, hình ảnh chuẩn và audio Việt/Anh.
10. **Quản lý Lịch sử Nhận diện Hình ảnh AI (`NhanDienHinhAnhPage.tsx` - Bảng `nhan_dien_hinh_anh`):**
    - Theo dõi, lọc theo đối tượng (Học sinh Lớp 1/2/3, Người nước ngoài) và trạng thái xử lý (`cho_xu_ly`, `dang_xu_ly`, `hoan_thanh`, `loi`), kiểm tra ảnh tải lên, kết quả nhận diện, độ tin cậy (%) và chỉnh sửa/hiệu đính kết quả.
11. **Quản lý Yêu cầu OCR Nhận diện chữ (`YeuCauOcrPage.tsx` - Bảng `yeu_cau_ocr`):**
    - Giám sát các yêu cầu trích xuất chữ từ ảnh của Học sinh & Người nước ngoài, kiểm tra văn bản OCR nhận được, độ chính xác (%), file âm thanh TTS sinh ra và thông báo lỗi (nếu có).

### C. Nhóm chức năng Quản trị Học liệu & Kết quả cho Học sinh Tiểu học (Lớp 1 – Lớp 3)
12. **Quản lý Cấu trúc Phần học & Chủ đề Tiểu học:**
    - **Quản lý Phần học theo lớp (`PhanHocPage.tsx` - Bảng `phan_hoc`):** CRUD Phần 1 (Đọc âm, từ, câu) và Phần 2 (Đoạn văn) cho từng lớp.
    - **Quản lý Chủ đề bài học (`ChuDePage.tsx` - Bảng `chu_de`):** CRUD chủ đề tập đọc theo khối lớp 1, 2, 3 kèm hình ảnh minh họa.
13. **Quản trị Tập đọc Phần 1 – Đọc âm, từ, câu (Lớp 1):**
    - **Quản lý Tuần học Lớp 1 (`tuanhoc_lop1.tsx` - `/api/tuan-hoc-lop-1` - Bảng `tuan_hoc_lop1`):** CRUD 35 tuần học kèm upload ảnh tuần qua `FormData`/`multer`.
    - **Quản lý Bài học Lớp 1 Phần 1 (`baihoc_lop1.tsx` - `/api/baihoc-lop1` - Bảng `bai_hoc_lop1_phan1`):** CRUD bài học theo từng tuần kèm upload ảnh bài học.
    - **Quản lý Chữ / Âm / Vần đồng bộ 13 cột (`chuamvanlop1.tsx` - `/api/chu-am-van` - Bảng `chu_am_van` JOIN `bai_hoc_lop1_phan1` & `am_thanh_chu_am`):** CRUD chữ cái đơn / vần / từ / câu, cách đọc trơn, cách đọc đánh vần, thanh điệu, kiểu hiển thị (1–4) và hình minh họa.
    - **Quản lý Âm thanh Chữ / Âm / Vần (`AmThanhChuAmPage.tsx` - Bảng `am_thanh_chu_am`):** CRUD và nghe thử file audio `doc_chinh`, `danh_van`, `cau_luyen_tap`.
14. **Quản trị Tập đọc Phần 2 – Bài đọc & Đoạn văn (Lớp 1, 2, 3):**
    - **Quản lý Danh sách Bài đọc (`BaiDocList.tsx` - `/api/bai-doc` - Bảng `bai_doc`):** Lọc theo Lớp 1/2/3, tìm kiếm tên bài, xem chi tiết toàn văn, thêm/sửa/xóa bài đọc.
    - **Công cụ Soạn thảo Bài Tập đọc Tương tác (`AddTapDoc.tsx` gồm `Am.tsx` & `Van.tsx`):**
      - *Tab 1 – Soạn bài Đọc âm, từ, câu:* Chọn tuần, tải ảnh, thêm nhiều mục chữ/từ/câu, chọn đọc thẳng hoặc tạo thẻ tag đánh vần (`DanhVanTags`), chọn trực quan 1 trong 4 kiểu bố cục hiển thị (`KieuCachSelector`), gắn nhiều file âm thanh và bấm nghe thử ngay (`MultiAudioTest`).
      - *Tab 2 – Soạn bài Đoạn văn:* Nhập văn bản trên `RichEditor`, bật chế độ **🔴 Bôi từ khó** (tô chọn từ trong văn bản → tự động in đậm màu đỏ và trích xuất xuống danh sách *Hiểu từ khó* bên dưới), nhập giải nghĩa, gắn audio bài mẫu, audio từng từ khó và audio từng đoạn đọc theo mẫu.
    - **Quản lý Đoạn văn (`DoanVanPage.tsx` - Bảng `doan_van`):** CRUD từng đoạn văn con và ghi chú hiển thị UI của bài đọc.
    - **Quản lý Âm thanh Bài đọc (`AmThanhBaiDocPage.tsx` - Bảng `am_thanh_bai_doc`):** CRUD audio đọc mẫu toàn bài (`toan_bai`) và từng đoạn (`doan`).
    - **Quản lý Từ khó (`TuKhoPage.tsx` - Bảng `tu_kho`):** CRUD từ khó, giải thích nghĩa, liên kết phương ngữ vùng miền và audio phát âm.
    - **Quản lý Câu hỏi & Đáp án Tìm hiểu Bài đọc (`CauHoiBaiDocPage.tsx` - Bảng `cau_hoi_bai_doc`):** CRUD câu hỏi đọc hiểu, đáp án gợi ý chuẩn và audio câu hỏi/đáp án.
15. **Quản trị Luyện viết Tiểu học:**
    - **Quản lý Bài luyện viết (`BaiLuyenVietPage.tsx` - Bảng `bai_luyen_viet`):** CRUD bài luyện viết theo lớp và tuần học.
    - **Quản lý Chữ cái & Video hướng dẫn nét viết (`ChuLuyenVietPage.tsx` - Bảng `chu_luyen_viet`):** CRUD nhãn chữ hiển thị, mã `VIDEO_MAP` và upload/xem trước video nét viết chuẩn.
16. **Quản trị Chính tả Tiểu học & Chấm điểm AI OCR:**
    - **Quản lý Đề bài Chính tả Học sinh (`BaiChinhTaHsPage.tsx` - Bảng `bai_chinh_ta_hs`):** CRUD đề bài chính tả theo lớp/tuần, đoạn văn gốc chuẩn để đối chiếu chấm OCR, hướng dẫn làm bài và audio đọc mẫu.
    - **Quản lý Kết quả Chấm Chính tả OCR (`KetQuaChinhTaHsPage.tsx` - Bảng `ket_qua_chinh_ta_hs`):** Tra cứu bài nộp của học sinh, đối chiếu ảnh chụp vở gốc – ảnh AI khoanh vùng lỗi sai – văn bản OCR đọc được – JSON chi tiết lỗi sai – tổng từ sai và điểm số (thang 10).
17. **Quản lý Tiến trình Học tập Học sinh (`TienTrinhHocSinhPage.tsx` - Bảng `tien_trinh_hoc_sinh`):**
    - Theo dõi, lọc và cập nhật trạng thái học tập của học sinh theo khối lớp, loại bài (`doc_am_tu_cau`, `doan_van`, `luyen_viet`) và chế độ học (1, 2, 3).

### D. Nhóm chức năng Quản trị Học liệu & Kết quả cho Người nước ngoài (Trình độ A1 / A2)
18. **Bảng điều khiển Tổng quan Người nước ngoài (`tong-quan-nnn.tsx`):**
    - Theo dõi số lượng học viên quốc tế, các bộ đề tổng hợp, tỷ lệ hoàn thành và cấu trúc phân bổ ngân hàng câu hỏi theo 5 dạng chuẩn hóa.
19. **Quản lý Chương trình & Lộ trình 3 Phần dạng Game Leo núi (`QuanLyChuongTrinhNN.tsx`, `DuolingoRoadmap.tsx`, `BaiHocNnSqlPage.tsx` - Bảng `bai_hoc_nn`):**
    - Chuyển đổi linh hoạt giữa 3 phần (**Phần 1: Ngữ âm & Chữ viết**, **Phần 2: Luyện phát âm**, **Phần 3: Bài học theo chủ đề**) và 2 chế độ xem: **Lộ trình Dây Leo Núi Ziczac** & **Bảng quản trị dữ liệu**.
    - Thêm/sửa/xóa bài học và chủ đề song ngữ Việt – Anh, cấu hình cấp độ CEFR (`A1`, `A2`, `B1`...), bật/tắt trạng thái hiển thị và tọa độ trạm (`roadmap_x`, `roadmap_y`).
    - Quản lý chuyên biệt danh sách bài học Phần 2 (`danh-sach-bai-hoc-p2.tsx`) và danh sách chủ đề giao tiếp Phần 3 (`danh-sach-chu-de-p3.tsx`) kèm chức năng **☁️ Đồng bộ dữ liệu mẫu lên MySQL**.
20. **Quản lý 6 Kỹ năng Thành phần trong từng Bài học (`SixSkillsManagerModal.tsx`, `KyNangNnPage.tsx`, `BaiTapKyNangPage.tsx` - Bảng `ky_nang_nn`, `bai_tap_ky_nang`):**
    - Quản lý cây danh mục 6 kỹ năng chính & các tiểu mục con (`1.1`, `1.2`, `1.3`, `3.1`, `3.2`).
    - Mở modal trực tiếp từ từng trạm trên bản đồ Leo núi để thêm/sửa/xóa câu/từ luyện tập cho từng kỹ năng và nghe thử giọng đọc TTS Tiếng Việt (`Web Speech Synthesis`).
21. **Quản lý Nội dung Chuyên sâu Phần bài học & JSON Kỹ năng P2/P3:**
    - **Quản lý Phần bài học (`phan-bai-nn.tsx` - Bảng `phan_bai_nn`):** CRUD các Part nội dung lý thuyết song ngữ bên trong từng bài học, hỗ trợ nạp mẫu nhanh lên MySQL.
    - **Quản lý Nội dung Kỹ năng Phần 2 Phát âm (`BaiHocPhatAmPhan2Page.tsx` - Bảng `baihoc_phatam_phan2`) & Phần 3 Chủ đề (`BaiHocChuDePhan3Page.tsx` - Bảng `baihoc_chude_phan3`):** CRUD dữ liệu cấu trúc JSON (`noi_dung_chinh`, `noi_dung_phu`, `bai_kiem_tra` Quick Quiz) và audio mẫu.
22. **Quản lý Ngân hàng Câu hỏi Bài tập Tổng hợp 5 Dạng (`ExerciseAdminManager.tsx`, `phan2bai4.tsx`, `phan3bai5.tsx`, `CauHoiNnSqlPage.tsx` - Bảng `cau_hoi_nn`):**
    - Quản trị theo từng tab chuyên biệt: *Tất cả câu hỏi*, *Trắc nghiệm*, *Điền từ*, *Ngữ pháp*, *Hội thoại*, *Nghe & Điền từ*.
    - Xem chi tiết, thêm mới, chỉnh sửa đề bài/phương án JSON/đáp án chuẩn/giải thích, bật/tắt hiển thị câu hỏi, xóa câu hỏi và **☁️ Nạp tự động bộ 50 câu hỏi chuẩn lên MySQL**.
23. **Quản lý Từ vựng & Ngữ pháp Người nước ngoài (`tu-vung-nnn.tsx`, `TuVungSqlPage.tsx`, `ngu-phap-nnn.tsx` - Bảng `tu_vung`):**
    - CRUD kho từ vựng Tiếng Việt – Tiếng Anh (từ loại `N/V/ADJ/ADV`, phiên âm IPA, nghĩa Anh, câu ví dụ, liên kết vùng miền, hình ảnh, âm thanh) và đồng bộ hai chiều với MySQL.
    - CRUD các chủ điểm cấu trúc quy tắc ngữ pháp A1–A2 và ví dụ minh họa.
24. **Quản lý Kết quả Học tập, Tiến trình & Khảo sát Học viên Quốc tế:**
    - **Bảng điểm & Kết quả Chính tả NN (`ket-qua-nnn.tsx`, `KetQuaChinhTaNnPage.tsx` - Bảng `ket_qua_chinh_ta`):** Xem thống kê lượt nộp, điểm trung bình, học viên đạt xuất sắc (≥ 80%) và xem phiếu điểm chi tiết theo 5 dạng bài của từng học viên.
    - **Tiến trình học Người nước ngoài (`TienTrinhNguoiNuocNgoaiPage.tsx` - Bảng `tien_trinh_nguoi_nuoc_ngoai`):** Theo dõi và cập nhật trạng thái hoàn thành, điểm số (0–100) và số lần luyện tập trên lộ trình.
    - **Khảo sát đầu vào Người nước ngoài (`KhaoSatNguoiNuocNgoaiPage.tsx` - Bảng `khao_sat_nguoi_nuoc_ngoai`):** Tra cứu, lọc theo trình độ và quản lý dữ liệu khảo sát nhu cầu học tập của người học nước ngoài.

---

# PHẦN 2: DANH SÁCH CHI TIẾT USE CASE, SƠ ĐỒ TRÌNH TỰ & SƠ ĐỒ HOẠT ĐỘNG CHO 3 ĐỐI TƯỢNG

---

## 2.1. Danh sách Tên Use Case (Ca sử dụng) Chi tiết

### 2.1.1. Nhóm Use Case Chung (Dùng cho Học sinh Tiểu học, Người nước ngoài & Admin)

| Mã UC | Tên Use Case chi tiết | Tác nhân (Actor) | Quan hệ mở rộng (`include` / `extend`) | Bảng SQL / API liên quan |
| :--- | :--- | :--- | :--- | :--- |
| **UC-C01** | Đăng ký tài khoản người học mới | Học sinh TH, Người nước ngoài | `<<include>>` Chọn vai trò người học (`nguoi_dung_vai_tro`) | `POST /api/register`, `nguoi_dung`, `nguoi_dung_vai_tro` |
| **UC-C02** | Đăng nhập hệ thống | Học sinh TH, Người nước ngoài, Admin | `<<include>>` Kiểm tra trạng thái khóa tài khoản; `<<extend>>` Đăng nhập qua mạng xã hội (`social_id`) | `POST /api/login`, `nguoi_dung`, `phien_dang_nhap` |
| **UC-C03** | Đăng xuất hệ thống | Học sinh TH, Người nước ngoài, Admin | `<<include>>` Xóa phiên làm việc hiện tại (`clearAuthSession`) | `phien_dang_nhap`, `authSession.ts` |
| **UC-C04** | Xem và cập nhật thông tin hồ sơ cá nhân | Học sinh TH, Người nước ngoài, Admin | `<<extend>>` Thay đổi ảnh đại diện, mật khẩu, vùng miền | `GET /api/user-info/:id`, `PUT /api/users/:id`, `nguoi_dung` |

---

### 2.1.2. Danh sách Use Case Chi tiết cho Đối tượng 1: User Học sinh Tiểu học (Lớp 1 – Lớp 3)

| Mã UC | Tên Use Case chi tiết | Phân rã Use Case con (`<<include>>` / `<<extend>>`) | Bảng SQL / API ánh xạ |
| :--- | :--- | :--- | :--- |
| **UC-HS01** | Chọn khối lớp (Lớp 1, Lớp 2, Lớp 3) và chương trình học | `<<include>>` Tải danh mục kỹ năng và phần học theo khối lớp | `/api/classes`, `/api/program-name`, `/api/skills`, `lop_hoc`, `chuong_trinh`, `phan_hoc` |
| **UC-HS02** | Xem lộ trình Tuần học và Bài học Tập đọc Lớp 1 (Phần 1) | `<<include>>` Chọn tuần học (Tuần 1–35) → Chọn bài học âm/vần trong tuần | `/api/tuan-hoc-lop-1`, `/api/baihoc-lop1`, `tuan_hoc_lop1`, `bai_hoc_lop1_phan1` |
| **UC-HS03** | Luyện Tập đọc Âm, Chữ cái, Vần, Từ và Câu ứng dụng (Phần 1) | `<<include>>` Xem mặt chữ & hình minh họa theo 4 kiểu hiển thị; `<<extend>>` Nghe đọc chính (`doc_chinh`), Nghe đánh vần (`danh_van`), Nghe câu luyện tập (`cau_luyen_tap`) | `/api/chu-am-van`, `chu_am_van`, `am_thanh_chu_am` |
| **UC-HS04** | Tra cứu và chọn Bài Tập đọc Đoạn văn theo Chủ đề & Khối lớp (Phần 2) | `<<extend>>` Lọc bài tập đọc theo Lớp 1/2/3, Chủ đề hoặc Tuần học | `/api/bai-doc`, `chu_de`, `bai_doc` |
| **UC-HS05** | Nghe đọc mẫu toàn bài Tập đọc (Chế độ học 1) | `<<include>>` Phát âm thanh mẫu toàn bài (`toan_bai`) và hiển thị nội dung bài đọc | `/api/am-thanh-bai-doc`, `bai_doc`, `am_thanh_bai_doc` |
| **UC-HS06** | Học và giải nghĩa Từ khó trong bài đọc (Chế độ học 2) | `<<include>>` Xem giải thích từ khó & nghe phát âm từ khó; `<<extend>>` Xem đối chiếu từ đồng nghĩa vùng miền Bắc – Trung – Nam | `/api/tu-kho`, `tu_kho`, `tu_vung_vung_mien` |
| **UC-HS07** | Luyện đọc theo mẫu từng Đoạn văn (Chế độ học 3) | `<<include>>` Chọn đoạn văn (`so_doan`), nghe audio mẫu từng đoạn (`doan`) và tập đọc theo | `/api/doan-van`, `/api/am-thanh-bai-doc`, `doan_van`, `am_thanh_bai_doc` |
| **UC-HS08** | Trả lời Câu hỏi tìm hiểu nội dung Bài đọc | `<<include>>` Xem/nghe câu hỏi bài đọc; `<<extend>>` Xem đáp án gợi ý chuẩn và nghe audio giải đáp | `/api/cau-hoi-bai-doc`, `cau_hoi_bai_doc` |
| **UC-HS09** | Luyện viết Chữ cái và Từ ghép theo Video nét viết mẫu | `<<include>>` Chọn bài luyện viết theo tuần → Xem video hướng dẫn quy trình đặt bút và nét viết chuẩn | `bai_luyen_viet`, `chu_luyen_viet` |
| **UC-HS10** | Làm bài Luyện viết Chính tả (Nghe – viết / Nhớ – viết) | `<<include>>` Xem hướng dẫn bài chính tả và nghe file audio đọc mẫu đề bài | `bai_chinh_ta_hs` |
| **UC-HS11** | Chụp ảnh vở chính tả nộp bài và Nhận kết quả chấm điểm AI OCR | `<<include>>` Tải ảnh bài viết tay lên hệ thống → Nhận diện chữ viết OCR → So khớp đề gốc & khoanh lỗi sai trên ảnh → Xem điểm số và chi tiết từ viết sai | `POST /api/upload-file`, `bai_chinh_ta_hs`, `ket_qua_chinh_ta_hs` |
| **UC-HS12** | Nhận diện đồ vật / con vật / chữ cái qua Camera AI để học từ & tập viết | `<<include>>` Chụp ảnh đối tượng → Xem tên Tiếng Việt, chữ mẫu luyện viết và nghe phát âm chuẩn | `nhan_dien_hinh_anh`, `mau_nhan_dien` |
| **UC-HS13** | Quét ảnh văn bản Tiếng Việt (OCR) để chuyển thành chữ và nghe đọc TTS | `<<include>>` Gửi ảnh cần đọc → Trích xuất văn bản OCR → Nghe đọc thành tiếng qua TTS | `yeu_cau_ocr`, `am_thanh_tts` |
| **UC-HS14** | Xem Tiến trình học tập và Ôn tập kỹ năng Tiểu học | `<<extend>>` Lọc tiến độ theo loại bài (Đọc âm/từ/câu, Đoạn văn, Luyện viết) và lịch sử điểm chính tả | `tien_trinh_hoc_sinh`, `ket_qua_chinh_ta_hs` |

---

### 2.1.3. Danh sách Use Case Chi tiết cho Đối tượng 2: User Người nước ngoài học Tiếng Việt (Trình độ A1)

| Mã UC | Tên Use Case chi tiết | Phân rã Use Case con (`<<include>>` / `<<extend>>`) | Bảng SQL / API ánh xạ |
| :--- | :--- | :--- | :--- |
| **UC-NN01** | Thực hiện Khảo sát đầu vào trình độ và mục tiêu học Tiếng Việt | `<<include>>` Khai báo ngôn ngữ mẹ đẻ, trình độ hiện tại, mục tiêu, thời gian luyện mỗi ngày | `khao_sat_nguoi_nuoc_ngoai` |
| **UC-NN02** | Xem và chọn bài học trên Lộ trình 3 Phần dạng Game Leo núi (Duolingo Roadmap) | `<<include>>` Chuyển đổi giữa Phần 1 (Ngữ âm & Chữ viết), Phần 2 (Luyện phát âm), Phần 3 (Chủ đề giao tiếp) | `/api/bai-hoc-nn`, `bai_hoc_nn`, `tien_trinh_nguoi_nuoc_ngoai` |
| **UC-NN03** | Học lý thuyết song ngữ theo từng Phần bài học nhỏ (Part 1, 2, 3...) | `<<include>>` Đọc hướng dẫn Tiếng Việt – Tiếng Anh và nghe âm thanh minh họa | `/api/phan-bai-nn`, `phan_bai_nn`, `baihoc_phatam_phan2`, `baihoc_chude_phan3` |
| **UC-NN04** | Luyện Kỹ năng 1: Phát âm Tiếng Việt (Tập phát âm, Ghép tổ hợp âm, 6 Thanh điệu) | `<<include>>` Xem khẩu hình/IPA, nghe âm mẫu chuẩn và luyện phát âm theo 3 tiểu mục `1.1`, `1.2`, `1.3` | `/api/bai-tap-ky-nang`, `ky_nang_nn`, `bai_tap_ky_nang`, `baihoc_phatam_phan2` |
| **UC-NN05** | Luyện Kỹ năng 2: Nghe câu mẫu và Lặp lại theo ngữ điệu | `<<include>>` Nghe audio người bản xứ và lặp lại câu giao tiếp A1 | `/api/bai-tap-ky-nang`, `bai_tap_ky_nang` |
| **UC-NN06** | Luyện Kỹ năng 3: Tập đọc chữ, từ vựng và Tập đối thoại giao tiếp | `<<include>>` Thực hành tiểu mục `3.1. Đọc chữ & từ` và `3.2. Tập đối thoại thực tế` | `/api/bai-tap-ky-nang`, `bai_tap_ky_nang`, `baihoc_chude_phan3` |
| **UC-NN07** | Luyện Kỹ năng 4: Học cấu trúc Ngữ pháp và Mẫu câu Tiếng Việt A1 | `<<include>>` Xem quy tắc câu khẳng định, phủ định, nghi vấn và câu ví dụ song ngữ | `bai_tap_ky_nang`, `baihoc_chude_phan3` |
| **UC-NN08** | Luyện Kỹ năng 5: Nhận diện thành phần câu và Thay thế từ vựng theo ngữ cảnh | `<<include>>` Thay thế đại từ xưng hô / danh từ vào khung câu mẫu giao tiếp | `/api/bai-tap-ky-nang`, `bai_tap_ky_nang` |
| **UC-NN09** | Luyện Kỹ năng 6: Nghe – Viết chính tả Tiếng Việt có dấu | `<<include>>` Nghe từ/câu mẫu → Gõ câu trả lời Tiếng Việt có dấu → Kiểm tra đúng/sai và lưu lịch sử | `POST /api/ket-qua-chinh-ta`, `bai_tap_ky_nang`, `ket_qua_chinh_ta` |
| **UC-NN10** | Tra cứu và học Từ vựng Tiếng Việt – Tiếng Anh theo Bài học & Chủ đề | `<<include>>` Nghe phát âm, xem từ loại (`N/V/ADJ/ADV`), nghĩa tiếng Anh, ví dụ; `<<extend>>` Tra cứu từ tương đương Bắc – Trung – Nam | `/api/tu-vung`, `tu_vung`, `tu_vung_vung_mien` |
| **UC-NN11** | Làm Bài tập Tổng hợp cuối phần (50 câu – 5 dạng bài tương tác) | `<<include>>` Làm phần Trắc nghiệm (`trac_nghiem`), Điền từ (`dien_tu`), Ngữ pháp (`ngu_phap`), Hội thoại (`hoi_thoai`), Nghe & Điền từ (`nghe_dien_tu`) → Chấm điểm tự động | `/api/cau-hoi-nn`, `cau_hoi_nn`, `tien_trinh_nguoi_nuoc_ngoai` |
| **UC-NN12** | Nhận diện vật thể thực tế bằng AI sang Song ngữ Việt – Anh | `<<include>>` Chụp ảnh vật thể → Xem tên Việt/Anh, chữ viết Tiếng Việt và nghe audio 2 ngôn ngữ | `nhan_dien_hinh_anh`, `mau_nhan_dien` |
| **UC-NN13** | Quét ảnh chữ Tiếng Việt (OCR) và Nghe phát âm tự động (TTS) | `<<include>>` Tải ảnh biển hiệu/tài liệu Tiếng Việt → Nhận văn bản OCR và phát âm TTS | `yeu_cau_ocr`, `am_thanh_tts` |
| **UC-NN14** | Xem Bảng điểm chi tiết và Tiến trình chinh phục Lộ trình A1 | `<<include>>` Theo dõi tỷ lệ đạt (≥ 80%), số lần luyện tập và trạng thái hoàn thành từng bài/kỹ năng | `/api/ket-qua-chinh-ta`, `ket_qua_chinh_ta`, `tien_trinh_nguoi_nuoc_ngoai` |

---

### 2.1.4. Danh sách Use Case Chi tiết cho Đối tượng 3: Quản trị viên (Admin trên `VIETNAM_website_admin`)

#### Nhóm A: Quản trị Hệ thống, Tài khoản, Phân quyền, Danh mục gốc & AI/OCR/TTS

| Mã UC | Tên Use Case chi tiết | Phân rã thao tác / Quan hệ (`<<include>>` / `<<extend>>`) | File nguồn & Bảng SQL / API |
| :--- | :--- | :--- | :--- |
| **UC-AD01** | Đăng nhập trang Quản trị và Kiểm soát phiên bảo mật | `<<include>>` Xác thực MySQL & khởi tạo `sessionStorage`; `<<extend>>` Tự động hủy phiên khi rời trình duyệt | `DangNhap.tsx`, `authSession.ts`, `POST /api/login` |
| **UC-AD02** | Xem Bảng điều khiển Thống kê tổng quan toàn hệ thống (Dashboard) | `<<include>>` Truy vấn số liệu trực tiếp 8 bảng trọng tâm từ MySQL & hiển thị biểu đồ kỹ năng | `TrangChu.tsx`, `GET /api/dashboard-stats` |
| **UC-AD03** | Quản lý Tài khoản Người dùng (Xem, Tìm kiếm, Thêm, Sửa, Khóa/Mở, Xóa) | `<<include>>` Gán mã vai trò khi tạo/sửa; `<<include>>` Xóa liên kết vai trò trước khi xóa user | `nguoidung.tsx`, `/api/users`, `nguoi_dung`, `nguoi_dung_vai_tro` |
| **UC-AD04** | Quản lý Danh mục Vai trò hệ thống | CRUD mã vai trò, tên tiếng Việt, tên tiếng Anh, biểu tượng icon | `vaitro.tsx`, `/api/roles`, `vai_tro` |
| **UC-AD05** | Quản lý Phân quyền Người dùng – Vai trò | Lọc theo vai trò, gán mới, cập nhật hoặc gỡ quyền của tài khoản | `NguoiDungVaiTroPage.tsx`, `nguoi_dung_vai_tro` |
| **UC-AD06** | Giám sát và Quản lý Phiên đăng nhập người dùng | Tra cứu token, IP, thiết bị, hệ điều hành; thu hồi/đóng phiên đăng nhập | `PhienDangNhapPage.tsx`, `phien_dang_nhap` |
| **UC-AD07** | Quản lý Danh mục Chương trình học và Khối lớp | CRUD chương trình đào tạo (Tiểu học & Người nước ngoài) và danh mục Lớp học (Lớp 1, 2, 3) | `ChuongTrinhPage.tsx`, `LopHocPage.tsx`, `chuong_trinh`, `lop_hoc` |
| **UC-AD08** | Quản lý Danh mục Kỹ năng chung hệ thống | CRUD mã kỹ năng, tên kỹ năng, mô tả, lớp áp dụng và screen link | `KyNangPage.tsx`, `ky_nang` |
| **UC-AD09** | Quản lý Từ điển Từ vựng Vùng miền (Bắc – Trung – Nam) | CRUD cặp từ phương ngữ 3 miền, từ đồng nghĩa và ngữ cảnh sử dụng theo chủ đề | `TuVungVungMienPage.tsx`, `tu_vung_vung_mien` |
| **UC-AD10** | Quản lý Thư viện Âm thanh TTS toàn hệ thống | Lọc theo định dạng/nguồn tạo, nghe thử, upload file audio mới và quản lý văn bản gốc phát âm | `AmThanhTtsPage.tsx`, `am_thanh_tts`, `POST /api/upload-file` |
| **UC-AD11** | Quản lý Thư viện Mẫu nhận diện AI | CRUD mẫu đối tượng (chữ cái, con vật, đồ vật...), gắn JSON tags, ảnh chuẩn và audio Việt – Anh | `MauNhanDienPage.tsx`, `mau_nhan_dien` |
| **UC-AD12** | Giám sát và Quản lý Lịch sử Nhận diện Hình ảnh AI | Lọc theo loại đối tượng & trạng thái xử lý, kiểm tra ảnh gốc, độ tin cậy và hiệu đính kết quả | `NhanDienHinhAnhPage.tsx`, `nhan_dien_hinh_anh` |
| **UC-AD13** | Giám sát và Quản lý Yêu cầu OCR Nhận diện chữ | Theo dõi tiến độ xử lý OCR, đối chiếu ảnh gốc – văn bản trích xuất – audio TTS và xử lý lỗi | `YeuCauOcrPage.tsx`, `yeu_cau_ocr` |

#### Nhóm B: Quản trị Phân vùng Học sinh Tiểu học (Lớp 1 – Lớp 3)

| Mã UC | Tên Use Case chi tiết | Phân rã thao tác / Quan hệ (`<<include>>` / `<<extend>>`) | File nguồn & Bảng SQL / API |
| :--- | :--- | :--- | :--- |
| **UC-AD14** | Quản lý Cấu trúc Phần học và Chủ đề Tập đọc Tiểu học | CRUD Phần 1/Phần 2 theo khối lớp và CRUD Chủ đề bài học kèm ảnh minh họa | `PhanHocPage.tsx`, `ChuDePage.tsx`, `phan_hoc`, `chu_de` |
| **UC-AD15** | Quản lý Danh sách Tuần học Lớp 1 (35 tuần) | Tìm kiếm, xem chi tiết, thêm/sửa tuần học kèm upload ảnh tuần (`FormData`), xóa tuần học | `tuanhoc_lop1.tsx`, `/api/tuan-hoc-lop-1`, `tuan_hoc_lop1` |
| **UC-AD16** | Quản lý Bài học Lớp 1 Phần 1 (Đọc âm, vần) | Tìm kiếm, xem chi tiết, thêm/sửa bài học theo tuần kèm upload ảnh bìa bài học, xóa bài | `baihoc_lop1.tsx`, `/api/baihoc-lop1`, `bai_hoc_lop1_phan1` |
| **UC-AD17** | Quản lý Chữ / Âm / Vần Lớp 1 (Đồng bộ liên kết 3 bảng – 13 cột) | CRUD chữ cái/âm/vần, cách đọc trơn, đánh vần, thanh điệu, kiểu hiển thị 1–4, ảnh minh họa | `chuamvanlop1.tsx`, `/api/chu-am-van`, `chu_am_van` |
| **UC-AD18** | Quản lý File Âm thanh Chữ / Âm / Vần Lớp 1 | Lọc theo chữ/âm và loại âm (`doc_chinh`, `danh_van`, `cau_luyen_tap`), upload và nghe thử audio | `AmThanhChuAmPage.tsx`, `am_thanh_chu_am` |
| **UC-AD19** | Quản lý Danh sách Bài Tập đọc Tiểu học (Lớp 1, 2, 3) | Lọc theo khối lớp, tìm kiếm tên bài, xem chi tiết toàn văn, thêm/sửa/xóa bài đọc | `BaiDocList.tsx`, `/api/bai-doc`, `bai_doc` |
| **UC-AD20** | Soạn thảo Bài Tập đọc mới bằng Công cụ Trực quan 2 Tab | `<<extend>>` Soạn bài Đọc âm/từ/câu (tạo thẻ đánh vần, chọn 4 kiểu bố cục, test nhiều loa audio) hoặc Soạn bài Đoạn văn (dùng `RichEditor` bôi đỏ tự động trích xuất từ khó, gắn audio mẫu) | `AddTapDoc.tsx`, `Am.tsx`, `Van.tsx`, `RichEditor.tsx` |
| **UC-AD21** | Quản lý Đoạn văn và Âm thanh Bài đọc / Đoạn văn | CRUD chia tách đoạn văn (`doan_van`) và quản lý file audio đọc toàn bài / từng đoạn (`am_thanh_bai_doc`) | `DoanVanPage.tsx`, `AmThanhBaiDocPage.tsx`, `/api/doan-van`, `/api/am-thanh-bai-doc` |
| **UC-AD22** | Quản lý Từ khó và Câu hỏi – Đáp án tìm hiểu Bài đọc | CRUD giải nghĩa từ khó kèm liên kết vùng miền (`tu_kho`); CRUD câu hỏi đọc hiểu, đáp án chuẩn & audio (`cau_hoi_bai_doc`) | `TuKhoPage.tsx`, `CauHoiBaiDocPage.tsx`, `/api/tu-kho`, `/api/cau-hoi-bai-doc` |
| **UC-AD23** | Quản lý Bài Luyện viết và Video hướng dẫn nét viết chữ Tiểu học | CRUD bài luyện viết theo lớp/tuần (`bai_luyen_viet`) và CRUD chữ luyện viết kèm upload video nét viết (`chu_luyen_viet`) | `BaiLuyenVietPage.tsx`, `ChuLuyenVietPage.tsx` |
| **UC-AD24** | Quản lý Đề bài Chính tả Tiểu học | CRUD đề bài chính tả nghe – viết theo lớp/tuần, đoạn văn gốc chuẩn chấm OCR, hướng dẫn và audio đọc mẫu | `BaiChinhTaHsPage.tsx`, `bai_chinh_ta_hs` |
| **UC-AD25** | Quản lý và Kiểm duyệt Kết quả Chấm Chính tả Học sinh bằng AI OCR | Lọc theo lớp/bài chính tả, xem ảnh vở gốc, ảnh khoanh lỗi sai, văn bản OCR, JSON chi tiết lỗi và cập nhật điểm số | `KetQuaChinhTaHsPage.tsx`, `ket_qua_chinh_ta_hs` |
| **UC-AD26** | Theo dõi và Quản lý Tiến trình Học tập Học sinh Tiểu học | Lọc và cập nhật tiến độ học tập theo học sinh, khối lớp, loại bài và chế độ học | `TienTrinhHocSinhPage.tsx`, `tien_trinh_hoc_sinh` |

#### Nhóm C: Quản trị Phân vùng Người nước ngoài học Tiếng Việt (Trình độ A1 / A2)

| Mã UC | Tên Use Case chi tiết | Phân rã thao tác / Quan hệ (`<<include>>` / `<<extend>>`) | File nguồn & Bảng SQL / API |
| :--- | :--- | :--- | :--- |
| **UC-AD27** | Xem Bảng điều khiển Tổng quan khu vực Người nước ngoài | Theo dõi thống kê học viên quốc tế, bộ đề tổng hợp và phân bổ 5 dạng câu hỏi | `tong-quan-nnn.tsx` |
| **UC-AD28** | Quản lý Lộ trình học 3 Phần trên Bản đồ Leo núi Duolingo & Bảng dữ liệu | Chuyển đổi 3 phần (`ngu_am`, `phat_am`, `chu_de`), chuyển chế độ Bản đồ / Bảng, thêm/sửa/xóa bài học & chủ đề, bật/tắt hiển thị, đồng bộ MySQL | `QuanLyChuongTrinhNN.tsx`, `DuolingoRoadmap.tsx`, `danh-sach-bai-hoc-p2.tsx`, `danh-sach-chu-de-p3.tsx`, `BaiHocNnSqlPage.tsx`, `/api/bai-hoc-nn` |
| **UC-AD29** | Quản lý Danh mục 6 Kỹ năng & Bài tập 6 Kỹ năng trong từng Bài học | CRUD cây kỹ năng (`ky_nang_nn`), mở modal 6 kỹ năng từ từng bài học để thêm/sửa/xóa mục luyện tập và nghe thử TTS Tiếng Việt | `SixSkillsManagerModal.tsx`, `KyNangNnPage.tsx`, `BaiTapKyNangPage.tsx`, `/api/bai-tap-ky-nang` |
| **UC-AD30** | Quản lý Phần bài học nhỏ (`Part 1..n`) và Nội dung JSON Kỹ năng Phần 2 & Phần 3 | CRUD các phần lý thuyết song ngữ (`phan_bai_nn`), nạp mẫu lên MySQL; CRUD cấu trúc JSON nội dung chính/phụ/Quick Quiz (`baihoc_phatam_phan2`, `baihoc_chude_phan3`) | `phan-bai-nn.tsx`, `BaiHocPhatAmPhan2Page.tsx`, `BaiHocChuDePhan3Page.tsx`, `/api/phan-bai-nn` |
| **UC-AD31** | Quản lý Ngân hàng Câu hỏi Bài tập Tổng hợp 5 Dạng (A1 & A2) | Lọc theo 5 dạng bài (Trắc nghiệm, Điền từ, Ngữ pháp, Hội thoại, Nghe & Điền từ), thêm/sửa/xóa/ẩn/hiện câu hỏi, định dạng JSON phương án và đồng bộ nhanh 50 câu lên MySQL | `ExerciseAdminManager.tsx`, `phan2bai4.tsx`, `phan3bai5.tsx`, `CauHoiNnSqlPage.tsx`, `/api/cau-hoi-nn` |
| **UC-AD32** | Quản lý Kho Từ vựng Tiếng Việt – Tiếng Anh và Chủ điểm Ngữ pháp | CRUD từ vựng song ngữ, phiên âm, từ loại, hình ảnh, audio, liên kết vùng miền (`tu_vung`) & đồng bộ MySQL; CRUD cấu trúc quy tắc ngữ pháp (`ngu-phap-nnn.tsx`) | `tu-vung-nnn.tsx`, `TuVungSqlPage.tsx`, `ngu-phap-nnn.tsx`, `/api/tu-vung` |
| **UC-AD33** | Tra cứu và Quản lý Kết quả Chính tả, Bảng điểm, Tiến trình & Khảo sát Học viên Quốc tế | Xem bảng điểm 5 kỹ năng (`ket-qua-nnn.tsx`), quản lý lịch sử chính tả (`ket_qua_chinh_ta`), tiến trình lộ trình (`tien_trinh_nguoi_nuoc_ngoai`) và khảo sát đầu vào (`khao_sat_nguoi_nuoc_ngoai`) | `ket-qua-nnn.tsx`, `KetQuaChinhTaNnPage.tsx`, `TienTrinhNguoiNuocNgoaiPage.tsx`, `KhaoSatNguoiNuocNgoaiPage.tsx` |

---

## 2.2. Danh sách Tên Sơ đồ Trình tự (Sequence Diagrams) Chi tiết

*(Mỗi sơ đồ trình tự được đặt tên chuẩn học thuật kèm danh sách đối tượng Lifeline tham gia để vẽ trực tiếp trong StarUML / Draw.io / PlantUML)*

### 2.2.1. Nhóm Sơ đồ Trình tự Chung (Xác thực & Tài khoản)

1. **SD-C01 – Sơ đồ trình tự: Đăng ký tài khoản và khởi tạo vai trò người học**
   - *Lifelines:* `Người học (HS / NNN)` → `Giao diện Đăng ký` → `Auth API (server.js)` → `CSDL MySQL (nguoi_dung, nguoi_dung_vai_tro)`.
2. **SD-C02 – Sơ đồ trình tự: Đăng nhập hệ thống và khởi tạo phiên làm việc**
   - *Lifelines:* `Tác nhân (HS / NNN / Admin)` → `Màn hình Đăng nhập (DangNhap.tsx)` → `POST /api/login` → `Bảng nguoi_dung & phien_dang_nhap` → `Session Manager (authSession.ts)`.
3. **SD-C03 – Sơ đồ trình tự: Kiểm tra bảo vệ tuyến đường (Protected Route) và Đăng xuất an toàn**
   - *Lifelines:* `Người dùng / Admin` → `Header / Router (App.tsx)` → `authSession.ts (sessionStorage)` → `Màn hình Đăng nhập`.

### 2.2.2. Danh sách Sơ đồ Trình tự cho Đối tượng 1: User Học sinh Tiểu học (Lớp 1 – Lớp 3)

4. **SD-HS01 – Sơ đồ trình tự: Chọn khối lớp (Lớp 1–3) và tải cấu trúc Chương trình, Kỹ năng, Phần học**
   - *Lifelines:* `Học sinh tiểu học` → `UI Chọn Lớp & Kỹ năng` → `GET /api/classes, /api/skills` → `MySQL (chuong_trinh, lop_hoc, ky_nang, phan_hoc)`.
5. **SD-HS02 – Sơ đồ trình tự: Học Tập đọc Phần 1 – Luyện đọc Chữ cái, Âm, Vần và Đánh vần theo Tuần học (Lớp 1)**
   - *Lifelines:* `Học sinh tiểu học` → `UI Tập đọc Phần 1` → `GET /api/tuan-hoc-lop-1, /api/baihoc-lop1, /api/chu-am-van` → `MySQL (tuan_hoc_lop1, bai_hoc_lop1_phan1, chu_am_van, am_thanh_chu_am)` → `Audio Player`.
6. **SD-HS03 – Sơ đồ trình tự: Học Tập đọc Phần 2 – Nghe đọc mẫu, Tra cứu Từ khó vùng miền và Đọc theo từng Đoạn văn**
   - *Lifelines:* `Học sinh tiểu học` → `UI Bài Tập đọc` → `GET /api/bai-doc, /api/doan-van, /api/tu-kho, /api/am-thanh-bai-doc` → `MySQL (bai_doc, doan_van, tu_kho, tu_vung_vung_mien, am_thanh_bai_doc)` → `Cập nhật tien_trinh_hoc_sinh`.
7. **SD-HS04 – Sơ đồ trình tự: Làm câu hỏi đọc hiểu tìm hiểu nội dung Bài tập đọc**
   - *Lifelines:* `Học sinh tiểu học` → `UI Câu hỏi Bài đọc` → `GET /api/cau-hoi-bai-doc` → `MySQL (cau_hoi_bai_doc)` → `Audio Player (am_thanh_cau, am_thanh_dap)`.
8. **SD-HS05 – Sơ đồ trình tự: Luyện viết Chữ cái và Từ ghép qua Video mô phỏng nét viết mẫu**
   - *Lifelines:* `Học sinh tiểu học` → `UI Luyện viết` → `API Luyện viết (/api/sql/bai_luyen_viet, /api/sql/chu_luyen_viet)` → `MySQL (bai_luyen_viet, chu_luyen_viet, tien_trinh_hoc_sinh)` → `Video Player`.
9. **SD-HS06 – Sơ đồ trình tự: Nghe đọc mẫu Chính tả, Chụp ảnh vở nộp bài và Chấm điểm tự động bằng AI OCR**
   - *Lifelines:* `Học sinh tiểu học` → `UI Chính tả & Camera` → `POST /api/upload-file` → `Dịch vụ AI OCR & So khớp lỗi` → `MySQL (bai_chinh_ta_hs, ket_qua_chinh_ta_hs)`.
10. **SD-HS07 – Sơ đồ trình tự: Chụp ảnh vật thể xung quanh để Nhận diện AI sang chữ viết và âm thanh Tiếng Việt**
    - *Lifelines:* `Học sinh tiểu học` → `UI Camera AI` → `POST /api/upload-file` → `AI Object Recognition` → `MySQL (mau_nhan_dien, nhan_dien_hinh_anh)`.
11. **SD-HS08 – Sơ đồ trình tự: Quét ảnh văn bản Tiếng Việt (OCR) và Phát âm tự động Text-To-Speech (TTS)**
    - *Lifelines:* `Học sinh tiểu học` → `UI Quét OCR` → `OCR & TTS Engine` → `MySQL (yeu_cau_ocr, am_thanh_tts)`.
12. **SD-HS09 – Sơ đồ trình tự: Xem Tiến trình học tập và Lịch sử điểm Chính tả của Học sinh Tiểu học**
    - *Lifelines:* `Học sinh tiểu học` → `UI Tiến trình & Kết quả` → `GET /api/sql/tien_trinh_hoc_sinh, /api/sql/ket_qua_chinh_ta_hs` → `MySQL`.

### 2.2.3. Danh sách Sơ đồ Trình tự cho Đối tượng 2: User Người nước ngoài học Tiếng Việt (Trình độ A1)

13. **SD-NN01 – Sơ đồ trình tự: Thực hiện Khảo sát đầu vào và Khởi tạo lộ trình học Tiếng Việt trình độ A1**
    - *Lifelines:* `Người nước ngoài` → `UI Khảo sát đầu vào` → `POST /api/sql/khao_sat_nguoi_nuoc_ngoai` → `MySQL (khao_sat_nguoi_nuoc_ngoai, bai_hoc_nn)`.
14. **SD-NN02 – Sơ đồ trình tự: Truy cập Bản đồ Lộ trình 3 Phần (Game Leo núi Duolingo) và Tải nội dung Phần bài học**
    - *Lifelines:* `Người nước ngoài` → `UI Lộ trình Leo núi` → `GET /api/bai-hoc-nn, /api/phan-bai-nn` → `MySQL (bai_hoc_nn, phan_bai_nn, tien_trinh_nguoi_nuoc_ngoai)`.
15. **SD-NN03 – Sơ đồ trình tự: Luyện tập Phát âm, Nghe – Lặp lại, Tập đọc đối thoại, Ngữ pháp và Thay thế từ (Kỹ năng 1 đến 5)**
    - *Lifelines:* `Người nước ngoài` → `UI 6 Kỹ năng Bài học` → `GET /api/bai-tap-ky-nang` → `MySQL (ky_nang_nn, bai_tap_ky_nang, baihoc_phatam_phan2, baihoc_chude_phan3)` → `TTS / Audio Player`.
16. **SD-NN04 – Sơ đồ trình tự: Luyện Nghe – Viết chính tả Tiếng Việt có dấu và Ghi nhận kết quả (Kỹ năng 6)**
    - *Lifelines:* `Người nước ngoài` → `UI Viết Chính tả NN` → `GET /api/bai-tap-ky-nang` → `POST /api/ket-qua-chinh-ta` → `MySQL (ket_qua_chinh_ta, tien_trinh_nguoi_nuoc_ngoai)`.
17. **SD-NN05 – Sơ đồ trình tự: Tra cứu Từ vựng Song ngữ Việt – Anh và Đối chiếu Phương ngữ Vùng miền**
    - *Lifelines:* `Người nước ngoài` → `UI Từ điển Bài học` → `GET /api/tu-vung, /api/sql/tu_vung_vung_mien` → `MySQL (tu_vung, tu_vung_vung_mien)`.
18. **SD-NN06 – Sơ đồ trình tự: Làm Bài tập Tổng hợp 50 câu (5 dạng: Trắc nghiệm, Điền từ, Ngữ pháp, Hội thoại, Nghe) và Chấm điểm**
    - *Lifelines:* `Người nước ngoài` → `UI Bài tập Tổng hợp` → `GET /api/cau-hoi-nn` → `Bộ chấm điểm (useExercise)` → `MySQL (cau_hoi_nn, tien_trinh_nguoi_nuoc_ngoai)`.
19. **SD-NN07 – Sơ đồ trình tự: Nhận diện Hình ảnh AI Song ngữ Việt – Anh và Quét chữ OCR sang giọng đọc TTS**
    - *Lifelines:* `Người nước ngoài` → `UI AI Camera / OCR` → `POST /api/upload-file` → `AI / OCR / TTS Service` → `MySQL (nhan_dien_hinh_anh, yeu_cau_ocr, am_thanh_tts)`.
20. **SD-NN08 – Sơ đồ trình tự: Xem Bảng điểm chi tiết 5 dạng bài và Tiến trình học tập của Người nước ngoài**
    - *Lifelines:* `Người nước ngoài` → `UI Kết quả & Tiến trình` → `GET /api/ket-qua-chinh-ta, /api/sql/tien_trinh_nguoi_nuoc_ngoai` → `MySQL`.

### 2.2.4. Danh sách Sơ đồ Trình tự cho Đối tượng 3: Quản trị viên (Admin trên `VIETNAM_website_admin`)

21. **SD-AD01 – Sơ đồ trình tự: Tải Bảng điều khiển Thống kê tổng quan thời gian thực từ MySQL (Admin Dashboard)**
    - *Lifelines:* `Admin` → `Dashboard (TrangChu.tsx)` → `GET /api/dashboard-stats` → `MySQL (8 truy vấn COUNT trên 8 bảng chính)`.
22. **SD-AD02 – Sơ đồ trình tự: Quản lý Người dùng, Vai trò và Phân quyền tài khoản (CRUD & Gán quyền)**
    - *Lifelines:* `Admin` → `NguoiDungList / VaiTro / NguoiDungVaiTroPage` → `/api/users, /api/roles, /api/sql/nguoi_dung_vai_tro` → `MySQL (nguoi_dung, vai_tro, nguoi_dung_vai_tro)`.
23. **SD-AD03 – Sơ đồ trình tự: Giám sát và Thu hồi Phiên đăng nhập của người dùng**
    - *Lifelines:* `Admin` → `PhienDangNhapPage (SqlTableManager)` → `GET/PUT/DELETE /api/sql/phien_dang_nhap` → `MySQL (phien_dang_nhap)`.
24. **SD-AD04 – Sơ đồ trình tự: Quản trị Danh mục gốc (Chương trình học, Lớp học, Kỹ năng) và Từ điển Vùng miền Bắc – Trung – Nam**
    - *Lifelines:* `Admin` → `ChuongTrinhPage / LopHocPage / KyNangPage / TuVungVungMienPage` → `/api/sql/:table` → `MySQL (chuong_trinh, lop_hoc, ky_nang, tu_vung_vung_mien)`.
25. **SD-AD05 – Sơ đồ trình tự: Quản trị Thư viện Âm thanh TTS, Mẫu nhận diện AI và Kiểm duyệt lịch sử AI / OCR**
    - *Lifelines:* `Admin` → `AmThanhTtsPage / MauNhanDienPage / NhanDienHinhAnhPage / YeuCauOcrPage` → `POST /api/upload-file` & `/api/sql/:table` → `Multer (/uploads)` & `MySQL`.
26. **SD-AD06 – Sơ đồ trình tự: Quản lý Tuần học Lớp 1, Bài học Phần 1 và Chữ / Âm / Vần 13 cột (kèm Upload ảnh minh họa)**
    - *Lifelines:* `Admin` → `TuanHocList / BaihocLop1List / ChuAmVanLop1List` → `POST/PUT/DELETE /api/tuan-hoc-lop-1, /api/baihoc-lop1, /api/chu-am-van` → `Multer` & `MySQL (tuan_hoc_lop1, bai_hoc_lop1_phan1, chu_am_van, am_thanh_chu_am)`.
27. **SD-AD07 – Sơ đồ trình tự: Soạn thảo Bài Tập đọc mới (Bôi đỏ trích xuất Từ khó tự động trên RichEditor & Test âm thanh)**
    - *Lifelines:* `Admin` → `AddTapDoc (Am.tsx / Van.tsx)` → `RichEditor (Highlight Mode)` & `AudioTest` → `API Bài đọc (/api/bai-doc, /api/doan-van, /api/tu-kho, /api/am-thanh-bai-doc)` → `MySQL`.
28. **SD-AD08 – Sơ đồ trình tự: Quản lý Bài Tập đọc, Đoạn văn, Từ khó, Âm thanh và Câu hỏi đọc hiểu Tiểu học**
    - *Lifelines:* `Admin` → `BaiDocList / DoanVanPage / TuKhoPage / CauHoiBaiDocPage` → `/api/bai-doc, /api/doan-van, /api/tu-kho, /api/cau-hoi-bai-doc` → `MySQL`.
29. **SD-AD09 – Sơ đồ trình tự: Quản lý Bài Luyện viết và Tải lên Video hướng dẫn nét viết chuẩn Tiểu học**
    - *Lifelines:* `Admin` → `BaiLuyenVietPage / ChuLuyenVietPage` → `POST /api/upload-file` & `/api/sql/bai_luyen_viet, /api/sql/chu_luyen_viet` → `MySQL`.
30. **SD-AD10 – Sơ đồ trình tự: Quản lý Đề bài Chính tả Tiểu học và Kiểm duyệt Kết quả Chấm Chính tả AI OCR**
    - *Lifelines:* `Admin` → `BaiChinhTaHsPage / KetQuaChinhTaHsPage` → `/api/sql/bai_chinh_ta_hs, /api/sql/ket_qua_chinh_ta_hs` → `MySQL`.
31. **SD-AD11 – Sơ đồ trình tự: Quản lý Lộ trình 3 Phần (Game Leo núi Duolingo), Phần bài học và 6 Kỹ năng Người nước ngoài**
    - *Lifelines:* `Admin` → `QuanLyChuongTrinhNN / DuolingoRoadmap / SixSkillsManagerModal / PhanBaiNN` → `/api/bai-hoc-nn, /api/phan-bai-nn, /api/bai-tap-ky-nang` → `MySQL (bai_hoc_nn, phan_bai_nn, ky_nang_nn, bai_tap_ky_nang)`.
32. **SD-AD12 – Sơ đồ trình tự: Quản lý Ngân hàng Câu hỏi Tổng hợp 5 Dạng và Đồng bộ dữ liệu mẫu (Seed 50 câu) lên MySQL**
    - *Lifelines:* `Admin` → `ExerciseAdminManager / CauHoiNnSqlPage` → `GET/POST/PUT/DELETE /api/cau-hoi-nn` → `MySQL (cau_hoi_nn)`.
33. **SD-AD13 – Sơ đồ trình tự: Quản lý Kho Từ vựng Song ngữ, Ngữ pháp, Kết quả, Tiến trình và Khảo sát Học viên Quốc tế**
    - *Lifelines:* `Admin` → `TuVungNNN / NguPhapNNN / KetQuaNNN / TienTrinhNguoiNuocNgoaiPage / KhaoSatNguoiNuocNgoaiPage` → `/api/tu-vung, /api/ket-qua-chinh-ta, /api/sql/:table` → `MySQL`.

---

## 2.3. Danh sách Tên Sơ đồ Hoạt động (Activity Diagrams) Chi tiết

*(Mỗi sơ đồ hoạt động được đặt tên chuẩn học thuật kèm các làn bơi Swimlanes và nút quyết định rẽ nhánh chính)*

### 2.3.1. Nhóm Sơ đồ Hoạt động Chung (Xác thực & Phiên làm việc)

1. **AD-C01 – Sơ đồ hoạt động: Quy trình Đăng nhập, Phân luồng theo Vai trò và Kiểm soát phiên làm việc**
   - *Swimlanes:* `Người dùng / Admin` | `Giao diện Ứng dụng` | `Backend Server & MySQL`.
   - *Rẽ nhánh chính:* Kiểm tra dữ liệu rỗng → Kiểm tra khớp tài khoản/mật khẩu → Kiểm tra `trang_thai == 1` (Hoạt động hay Bị khóa) → Phân luồng giao diện theo vai trò (`hoc_sinh_tieu_hoc` / `nguoi_nuoc_ngoai` / `Admin`).

### 2.3.2. Danh sách Sơ đồ Hoạt động cho Đối tượng 1: User Học sinh Tiểu học (Lớp 1 – Lớp 3)

2. **AD-HS01 – Sơ đồ hoạt động: Quy trình Học Tập đọc Phần 1 (Đọc âm, chữ cái, đánh vần và câu luyện tập) của Học sinh Lớp 1**
   - *Swimlanes:* `Học sinh Lớp 1` | `Ứng dụng Học tập` | `Hệ thống Backend & Kho Audio`.
   - *Rẽ nhánh chính:* Chọn tuần học → Chọn bài học → Chọn chế độ đọc (*Đọc chữ thẳng* hay *Đọc đánh vần*) → Phát âm thanh tương ứng → Lưu tiến trình `doc_am_tu_cau`.
3. **AD-HS02 – Sơ đồ hoạt động: Quy trình Học Tập đọc Phần 2 theo 3 Chế độ (Đọc mẫu – Hiểu từ khó vùng miền – Đọc theo đoạn) và Trả lời câu hỏi**
   - *Swimlanes:* `Học sinh tiểu học (Lớp 1–3)` | `Ứng dụng Học tập` | `Hệ thống Backend & MySQL`.
   - *Rẽ nhánh chính:* Chọn khối lớp & chủ đề → Chọn chế độ học (`1: Nghe đọc mẫu toàn bài` / `2: Xem giải nghĩa từ khó & phương ngữ 3 miền` / `3: Đọc theo mẫu từng đoạn`) → Trả lời câu hỏi đọc hiểu → Cập nhật `tien_trinh_hoc_sinh`.
4. **AD-HS03 – Sơ đồ hoạt động: Quy trình Luyện viết Chữ cái và Từ ghép theo Video mô phỏng nét viết chuẩn**
   - *Swimlanes:* `Học sinh tiểu học` | `Giao diện Luyện viết` | `Hệ thống Media & MySQL`.
   - *Rẽ nhánh chính:* Chọn khối lớp & tuần → Chọn chữ cái/từ ghép → Phát video nét viết mẫu → Thực hành viết & đánh dấu hoàn thành bài luyện viết.
5. **AD-HS04 – Sơ đồ hoạt động: Quy trình Nghe – Viết Chính tả, Chụp ảnh vở và Chấm điểm tự động bằng AI OCR**
   - *Swimlanes:* `Học sinh tiểu học` | `Ứng dụng Học tập` | `Dịch vụ AI OCR & Backend Chấm điểm`.
   - *Rẽ nhánh chính:* Nghe audio đọc mẫu đề chính tả → Viết vào vở và chụp ảnh tải lên → Kiểm tra chất lượng ảnh/OCR thành công hay lỗi → Đối chiếu văn bản OCR với `de_bai_goc` → Khoanh vùng từ sai trên ảnh, tính điểm thang 10 và hiển thị kết quả.
6. **AD-HS05 – Sơ đồ hoạt động: Quy trình Chụp ảnh Nhận diện vật thể AI và Quét văn bản OCR đọc thành tiếng (TTS) cho Học sinh**
   - *Swimlanes:* `Học sinh tiểu học` | `Giao diện Camera AI / OCR` | `Engine AI / OCR / TTS & MySQL`.
   - *Rẽ nhánh chính:* Tải/chụp ảnh → Phân nhánh tính năng (*Nhận diện vật thể* hay *Quét chữ OCR*) → Kiểm tra độ tin cậy nhận diện → Hiển thị chữ viết mẫu & phát âm thanh Tiếng Việt.

### 2.3.3. Danh sách Sơ đồ Hoạt động cho Đối tượng 2: User Người nước ngoài học Tiếng Việt (Trình độ A1)

7. **AD-NN01 – Sơ đồ hoạt động: Quy trình Khảo sát đầu vào và Xác lập lộ trình học Tiếng Việt trình độ A1**
   - *Swimlanes:* `Người nước ngoài` | `Giao diện Khảo sát` | `Hệ thống Backend & MySQL`.
   - *Rẽ nhánh chính:* Kiểm tra người học mới đã làm khảo sát chưa → Thu thập trình độ, ngôn ngữ mẹ đẻ, mục tiêu, thời gian học/ngày → Đề xuất trạm xuất phát trên lộ trình 3 Phần.
8. **AD-NN02 – Sơ đồ hoạt động: Quy trình Chinh phục Bài học trên Bản đồ Leo núi 3 Phần và Rèn luyện 6 Kỹ năng thành phần**
   - *Swimlanes:* `Người nước ngoài` | `Giao diện Lộ trình & 6 Kỹ năng` | `Hệ thống Backend & TTS`.
   - *Rẽ nhánh chính:* Chọn Phần học (`Ngữ âm` / `Phát âm` / `Chủ đề`) → Chọn Trạm bài học trên dây leo núi → Học lý thuyết `phan_bai_nn` → Lần lượt thực hành 6 kỹ năng (Phát âm, Nghe lặp lại, Tập đọc & đối thoại, Ngữ pháp, Nhận diện thay thế, Viết chính tả) → Cập nhật tiến độ mở khóa trạm tiếp theo.
9. **AD-NN03 – Sơ đồ hoạt động: Quy trình Luyện Nghe – Viết chính tả Tiếng Việt có dấu của Người nước ngoài**
   - *Swimlanes:* `Người nước ngoài` | `Giao diện Chính tả NN` | `Backend Chấm điểm & MySQL`.
   - *Rẽ nhánh chính:* Nghe file audio/TTS từ hoặc câu Tiếng Việt → Nhập chuỗi ký tự Tiếng Việt có dấu → So khớp đáp án (Đúng / Sai thanh điệu hoặc chữ cái) → Hiển thị gợi ý sửa lỗi và lưu vào `ket_qua_chinh_ta`.
10. **AD-NN04 – Sơ đồ hoạt động: Quy trình Làm Bài tập Tổng hợp 50 câu (5 dạng tương tác) và Đánh giá hoàn thành chặng (≥ 80%)**
    - *Swimlanes:* `Người nước ngoài` | `Giao diện Bài tập Tổng hợp` | `Bộ chấm điểm & MySQL`.
    - *Rẽ nhánh chính:* Thực hiện lần lượt 5 phần (Trắc nghiệm → Điền từ → Ngữ pháp → Hội thoại → Nghe & Điền từ) → Kiểm tra còn câu bỏ trống không → Tính tổng điểm phần trăm → Rẽ nhánh: `Điểm >= 80%` (Đạt chứng nhận hoàn thành chặng) hay `< 80%` (Gợi ý xem giải thích đáp án và luyện tập lại).
11. **AD-NN05 – Sơ đồ hoạt động: Quy trình Tra cứu Từ vựng Song ngữ Việt – Anh, Phương ngữ 3 miền và Sử dụng AI / OCR dịch – đọc Tiếng Việt**
    - *Swimlanes:* `Người nước ngoài` | `Giao diện Từ điển & AI/OCR` | `Hệ thống Backend & MySQL`.
    - *Rẽ nhánh chính:* Tìm kiếm bằng văn bản hoặc chụp ảnh vật thể/văn bản → Hiển thị nghĩa tiếng Anh, phiên âm, phương ngữ Bắc – Trung – Nam và phát âm TTS.

### 2.3.4. Danh sách Sơ đồ Hoạt động cho Đối tượng 3: Quản trị viên (Admin trên `VIETNAM_website_admin`)

12. **AD-AD01 – Sơ đồ hoạt động: Quy trình Đăng nhập Quản trị và Chính sách Bảo mật phiên làm việc (`authSession`)**
    - *Swimlanes:* `Admin` | `Trình duyệt & ProtectedRoute` | `Backend Express & MySQL`.
    - *Rẽ nhánh chính:* Truy cập URL quản trị → Kiểm tra loại điều hướng (`reload` giữ phiên hay truy cập mới / `bfcache` xóa phiên) → Xác thực `/api/login` → Vào Dashboard.
13. **AD-AD02 – Sơ đồ hoạt động: Quy trình Quản lý Tài khoản Người dùng, Vai trò, Phân quyền và Phiên đăng nhập**
    - *Swimlanes:* `Admin` | `Giao diện Quản lý User & Role` | `Backend API & MySQL`.
    - *Rẽ nhánh chính:* Chọn thao tác (Thêm / Sửa / Khóa tài khoản / Gán vai trò / Xóa user / Thu hồi phiên) → Kiểm tra tính hợp lệ dữ liệu bắt buộc → Cập nhật bảng chính & bảng trung gian `nguoi_dung_vai_tro`.
14. **AD-AD03 – Sơ đồ hoạt động: Quy trình Quản trị Danh mục gốc (Chương trình, Lớp, Kỹ năng) và Từ điển Vùng miền Bắc – Trung – Nam**
    - *Swimlanes:* `Admin` | `Bộ quản trị SqlTableManager` | `REST API (/api/sql/:table) & MySQL`.
    - *Rẽ nhánh chính:* Tìm kiếm / Lọc danh mục → Mở Modal Thêm/Sửa → Kiểm tra ràng buộc khóa ngoại & trường bắt buộc → Ghi nhận vào MySQL và làm mới bảng.
15. **AD-AD04 – Sơ đồ hoạt động: Quy trình Soạn thảo Bài Tập đọc Tiểu học (Tạo thẻ Đánh vần, Chọn 4 kiểu hiển thị và Bôi đỏ trích xuất Từ khó tự động)**
    - *Swimlanes:* `Admin` | `Giao diện AddTapDoc & RichEditor` | `Backend Upload / Bài đọc API & MySQL`.
    - *Rẽ nhánh chính:* Chọn Tab soạn bài (*Tab 1: Đọc âm, từ, câu* → Chọn đọc thẳng hoặc đánh vần, chọn Kiểu hiển thị 1–4, gắn & nghe thử nhiều file audio | *Tab 2: Đoạn văn* → Nhập bài đọc → Bật chế độ 🔴 Bôi từ khó → Tô chọn từ để tự động đổi màu đỏ và đẩy xuống danh sách Từ khó → Nhập giải nghĩa & gắn audio từng đoạn) → Lưu bài tập đọc.
16. **AD-AD05 – Sơ đồ hoạt động: Quy trình Quản trị Học liệu Luyện viết, Đề Chính tả và Kiểm duyệt Kết quả Chấm OCR của Học sinh Tiểu học**
    - *Swimlanes:* `Admin` | `Giao diện Quản trị Tiểu học` | `Backend Upload & MySQL`.
    - *Rẽ nhánh chính:* Tải lên video nét viết (`chu_luyen_viet`) / audio đề chính tả (`bai_chinh_ta_hs`) → Tra cứu bài nộp OCR của học sinh (`ket_qua_chinh_ta_hs`) → Đối chiếu ảnh gốc & ảnh khoanh lỗi → Duyệt hoặc hiệu chỉnh điểm số.
17. **AD-AD06 – Sơ đồ hoạt động: Quy trình Quản trị Lộ trình 3 Phần (Game Leo núi Duolingo), Phần bài học và 6 Kỹ năng cho Người nước ngoài**
    - *Swimlanes:* `Admin` | `Giao diện QuanLyChuongTrinhNN & SixSkillsModal` | `Backend API & MySQL`.
    - *Rẽ nhánh chính:* Chọn Phần học (1, 2, 3) → Chuyển chế độ Bản đồ Leo núi hoặc Bảng → Thêm/sửa trạm bài học hoặc mở Modal 6 Kỹ năng → Cập nhật bài tập kỹ năng, nghe thử TTS Tiếng Việt và đồng bộ lên MySQL.
18. **AD-AD07 – Sơ đồ hoạt động: Quy trình Biên soạn Ngân hàng Câu hỏi Bài tập Tổng hợp 5 Dạng và Đồng bộ dữ liệu mẫu lên MySQL**
    - *Swimlanes:* `Admin` | `Giao diện ExerciseAdminManager / CauHoiNnSqlPage` | `Backend API (/api/cau-hoi-nn) & MySQL`.
    - *Rẽ nhánh chính:* Chọn bộ đề (Phần 2 Bài 4 – A1 / Phần 3 Bài 5 – A2) → Chọn dạng câu hỏi (Trắc nghiệm / Điền từ / Ngữ pháp / Hội thoại / Nghe) → Kiểm tra cú pháp JSON phương án chọn → Lưu câu hỏi hoặc kích hoạt đồng bộ hàng loạt 50 câu mẫu vào bảng `cau_hoi_nn`.
19. **AD-AD08 – Sơ đồ hoạt động: Quy trình Quản trị Thư viện TTS, Mẫu nhận diện AI và Giám sát Yêu cầu AI / OCR toàn hệ thống**
    - *Swimlanes:* `Admin` | `Giao diện Quản trị AI / OCR / TTS` | `Multer Storage & MySQL`.
    - *Rẽ nhánh chính:* Tải lên mẫu hình ảnh/âm thanh chuẩn → Lọc lịch sử yêu cầu theo trạng thái (`cho_xu_ly`, `dang_xu_ly`, `hoan_thanh`, `loi`) → Kiểm tra trường hợp `loi` để cập nhật lại dữ liệu chuẩn hoặc mẫu nhận diện AI.

---

# PHỤ LỤC: BẢNG ÁNH XẠ ĐẦY ĐỦ 39 BẢNG MYSQL TRONG `VIETNAM_website_admin`

| STT | Tên bảng SQL | Khóa chính | Nhóm phân vùng | Trang quản trị Admin tương ứng |
| :---: | :--- | :--- | :--- | :--- |
| 1 | `nguoi_dung` | `id_nguoi_dung` | Hệ thống & Tài khoản | `src/pages/user/nguoidung.tsx` |
| 2 | `vai_tro` | `id` | Hệ thống & Tài khoản | `src/pages/user/vaitro.tsx` |
| 3 | `nguoi_dung_vai_tro` | `id` | Hệ thống & Tài khoản | `src/pages/he_thong/NguoiDungVaiTroPage.tsx` |
| 4 | `phien_dang_nhap` | `id` | Hệ thống & Tài khoản | `src/pages/he_thong/PhienDangNhapPage.tsx` |
| 5 | `chuong_trinh` | `id_chuong_trinh` | Danh mục gốc | `src/pages/he_thong/ChuongTrinhPage.tsx` |
| 6 | `lop_hoc` | `id` | Danh mục gốc | `src/pages/he_thong/LopHocPage.tsx` |
| 7 | `ky_nang` | `id_ky_nang` | Danh mục gốc | `src/pages/he_thong/KyNangPage.tsx` |
| 8 | `tu_vung_vung_mien` | `id` | Danh mục & Vùng miền | `src/pages/he_thong/TuVungVungMienPage.tsx` |
| 9 | `am_thanh_tts` | `id` | Thư viện TTS, AI & OCR | `src/pages/he_thong/AmThanhTtsPage.tsx` |
| 10 | `mau_nhan_dien` | `id` | Thư viện TTS, AI & OCR | `src/pages/he_thong/MauNhanDienPage.tsx` |
| 11 | `nhan_dien_hinh_anh` | `id` | Thư viện TTS, AI & OCR | `src/pages/he_thong/NhanDienHinhAnhPage.tsx` |
| 12 | `yeu_cau_ocr` | `id` | Thư viện TTS, AI & OCR | `src/pages/he_thong/YeuCauOcrPage.tsx` |
| 13 | `phan_hoc` | `id` | Học sinh tiểu học (Lớp 1–3) | `src/pages/tieu_hoc/PhanHocPage.tsx` |
| 14 | `chu_de` | `id` | Học sinh tiểu học (Lớp 1–3) | `src/pages/tieu_hoc/ChuDePage.tsx` |
| 15 | `tuan_hoc_lop1` | `id` | Học sinh tiểu học (Tập đọc P1) | `src/pages/tapdoc/tuanhoc_lop1.tsx` |
| 16 | `bai_hoc_lop1_phan1` | `id` | Học sinh tiểu học (Tập đọc P1) | `src/pages/tapdoc/baihoc_lop1.tsx` |
| 17 | `chu_am_van` | `id` | Học sinh tiểu học (Tập đọc P1) | `src/pages/tapdoc/chuamvanlop1.tsx` |
| 18 | `am_thanh_chu_am` | `id` | Học sinh tiểu học (Tập đọc P1) | `src/pages/tieu_hoc/AmThanhChuAmPage.tsx` |
| 19 | `bai_doc` | `id` | Học sinh tiểu học (Tập đọc P2) | `src/pages/BaiDocList.tsx`, `src/pages/AddTapDoc.tsx` |
| 20 | `doan_van` | `id` | Học sinh tiểu học (Tập đọc P2) | `src/pages/tieu_hoc/DoanVanPage.tsx` |
| 21 | `am_thanh_bai_doc` | `id` | Học sinh tiểu học (Tập đọc P2) | `src/pages/tieu_hoc/AmThanhBaiDocPage.tsx` |
| 22 | `tu_kho` | `id` | Học sinh tiểu học (Tập đọc P2) | `src/pages/tieu_hoc/TuKhoPage.tsx` |
| 23 | `cau_hoi_bai_doc` | `id` | Học sinh tiểu học (Tập đọc P2) | `src/pages/tieu_hoc/CauHoiBaiDocPage.tsx` |
| 24 | `bai_luyen_viet` | `id` | Học sinh tiểu học (Luyện viết) | `src/pages/tieu_hoc/BaiLuyenVietPage.tsx` |
| 25 | `chu_luyen_viet` | `id` | Học sinh tiểu học (Luyện viết) | `src/pages/tieu_hoc/ChuLuyenVietPage.tsx` |
| 26 | `bai_chinh_ta_hs` | `id` | Học sinh tiểu học (Chính tả) | `src/pages/tieu_hoc/BaiChinhTaHsPage.tsx` |
| 27 | `ket_qua_chinh_ta_hs` | `id` | Học sinh tiểu học (Chính tả OCR) | `src/pages/tieu_hoc/KetQuaChinhTaHsPage.tsx` |
| 28 | `tien_trinh_hoc_sinh` | `id` | Học sinh tiểu học (Tiến trình) | `src/pages/tieu_hoc/TienTrinhHocSinhPage.tsx` |
| 29 | `bai_hoc_nn` | `id` | Người nước ngoài (Lộ trình A1–A2) | `QuanLyChuongTrinhNN.tsx`, `BaiHocNnSqlPage.tsx`, `danh-sach-bai-hoc-p2.tsx`, `danh-sach-chu-de-p3.tsx` |
| 30 | `phan_bai_nn` | `id` | Người nước ngoài (Phần bài học) | `src/pages/nguoi_nuoc_ngoai/phan-bai-nn.tsx` |
| 31 | `ky_nang_nn` | `id` | Người nước ngoài (6 Kỹ năng) | `src/pages/nguoi_nuoc_ngoai/KyNangNnPage.tsx` |
| 32 | `baihoc_phatam_phan2` | `id` | Người nước ngoài (Phát âm P2) | `src/pages/nguoi_nuoc_ngoai/BaiHocPhatAmPhan2Page.tsx` |
| 33 | `baihoc_chude_phan3` | `id` | Người nước ngoài (Chủ đề P3) | `src/pages/nguoi_nuoc_ngoai/BaiHocChuDePhan3Page.tsx` |
| 34 | `bai_tap_ky_nang` | `id` | Người nước ngoài (Bài tập kỹ năng) | `BaiTapKyNangPage.tsx`, `SixSkillsManagerModal.tsx` |
| 35 | `tu_vung` | `id` | Người nước ngoài (Từ vựng) | `tu-vung-nnn.tsx`, `TuVungSqlPage.tsx` |
| 36 | `cau_hoi_nn` | `id` | Người nước ngoài (Câu hỏi 5 dạng) | `ExerciseAdminManager.tsx`, `CauHoiNnSqlPage.tsx` |
| 37 | `ket_qua_chinh_ta` | `id` | Người nước ngoài (KQ Chính tả) | `ket-qua-nnn.tsx`, `KetQuaChinhTaNnPage.tsx` |
| 38 | `tien_trinh_nguoi_nuoc_ngoai` | `id` | Người nước ngoài (Tiến trình) | `src/pages/nguoi_nuoc_ngoai/TienTrinhNguoiNuocNgoaiPage.tsx` |
| 39 | `khao_sat_nguoi_nuoc_ngoai` | `id` | Người nước ngoài (Khảo sát) | `src/pages/nguoi_nuoc_ngoai/KhaoSatNguoiNuocNgoaiPage.tsx` |

