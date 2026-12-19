import { useState, useEffect } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import Header from "../components/Header";
import Footer from "../components/Footer";
import Sidebar from "../components/Sidebar";
import DataTable from "../components/DataTable";
import AddTapDoc from "./AddTapDoc";
import BaiDocList from "./BaiDocList";
import VaiTro from "./user/vaitro";
import ChuAmVanLop1List from "./tapdoc/chuamvanlop1";
import { API_ENDPOINTS } from "../config/apiConfig";
import {
  baiHocList,
  tuVungList,
  nguPhapList,
  baiKiemTraList,
  ketQuaList,
  dashboardStats,
  User,
} from "../data/mockData";
import NguoiDungList from "./user/nguoidung";
import TuanHocList from "./tapdoc/tuanhoc_lop1";
import BaihocLop1List from "./tapdoc/baihoc_lop1";

// ── Người nước ngoài ──
import TongQuanNNN from "./nguoi_nuoc_ngoai/tong-quan-nnn";
import TuVungNNN   from "./nguoi_nuoc_ngoai/tu-vung-nnn";
import NguPhapNNN  from "./nguoi_nuoc_ngoai/ngu-phap-nnn";
import KetQuaNNN   from "./nguoi_nuoc_ngoai/ket-qua-nnn";
import Phan2Bai4   from "./nguoi_nuoc_ngoai/phan2bai4";
import Phan3Bai5   from "./nguoi_nuoc_ngoai/phan3bai5";
import DanhSachBaiHocP2 from "./nguoi_nuoc_ngoai/danh-sach-bai-hoc-p2";
import DanhSachChuDeP3  from "./nguoi_nuoc_ngoai/danh-sach-chu-de-p3";
import QuanLyChuongTrinhNN from "./nguoi_nuoc_ngoai/chuong_trinh_nn/QuanLyChuongTrinhNN";
import PhanBaiNN from "./nguoi_nuoc_ngoai/phan-bai-nn";

// ── Các trang bảng SQL mới: Hệ thống, Danh mục & AI/OCR ──
import NguoiDungVaiTroPage from "./he_thong/NguoiDungVaiTroPage";
import PhienDangNhapPage from "./he_thong/PhienDangNhapPage";
import LopHocPage from "./he_thong/LopHocPage";
import ChuongTrinhPage from "./he_thong/ChuongTrinhPage";
import KyNangPage from "./he_thong/KyNangPage";
import TuVungVungMienPage from "./he_thong/TuVungVungMienPage";
import AmThanhTtsPage from "./he_thong/AmThanhTtsPage";
import MauNhanDienPage from "./he_thong/MauNhanDienPage";
import NhanDienHinhAnhPage from "./he_thong/NhanDienHinhAnhPage";
import YeuCauOcrPage from "./he_thong/YeuCauOcrPage";

// ── Các trang bảng SQL mới: Học sinh tiểu học ──
import PhanHocPage from "./tieu_hoc/PhanHocPage";
import ChuDePage from "./tieu_hoc/ChuDePage";
import AmThanhChuAmPage from "./tieu_hoc/AmThanhChuAmPage";
import DoanVanPage from "./tieu_hoc/DoanVanPage";
import AmThanhBaiDocPage from "./tieu_hoc/AmThanhBaiDocPage";
import TuKhoPage from "./tieu_hoc/TuKhoPage";
import CauHoiBaiDocPage from "./tieu_hoc/CauHoiBaiDocPage";
import BaiLuyenVietPage from "./tieu_hoc/BaiLuyenVietPage";
import ChuLuyenVietPage from "./tieu_hoc/ChuLuyenVietPage";
import BaiChinhTaHsPage from "./tieu_hoc/BaiChinhTaHsPage";
import KetQuaChinhTaHsPage from "./tieu_hoc/KetQuaChinhTaHsPage";
import TienTrinhHocSinhPage from "./tieu_hoc/TienTrinhHocSinhPage";

// ── Các trang bảng SQL trực tiếp: Người nước ngoài ──
import CauHoiNnSqlPage from "./nguoi_nuoc_ngoai/CauHoiNnSqlPage";
import BaiHocNnSqlPage from "./nguoi_nuoc_ngoai/BaiHocNnSqlPage";
import KyNangNnPage from "./nguoi_nuoc_ngoai/KyNangNnPage";
import BaiHocPhatAmPhan2Page from "./nguoi_nuoc_ngoai/BaiHocPhatAmPhan2Page";
import BaiHocChuDePhan3Page from "./nguoi_nuoc_ngoai/BaiHocChuDePhan3Page";
import BaiTapKyNangPage from "./nguoi_nuoc_ngoai/BaiTapKyNangPage";
import TuVungSqlPage from "./nguoi_nuoc_ngoai/TuVungSqlPage";
import KetQuaChinhTaNnPage from "./nguoi_nuoc_ngoai/KetQuaChinhTaNnPage";
import TienTrinhNguoiNuocNgoaiPage from "./nguoi_nuoc_ngoai/TienTrinhNguoiNuocNgoaiPage";
import KhaoSatNguoiNuocNgoaiPage from "./nguoi_nuoc_ngoai/KhaoSatNguoiNuocNgoaiPage";
import { AdminSessionUser, clearAuthSession, getAuthSession } from "../utils/authSession";

interface TrangChuProps {
  sessionUser?: AdminSessionUser | null;
  onLogoutSession?: () => void;
}

export default function TrangChu({ sessionUser, onLogoutSession }: TrangChuProps) {
  const navigate = useNavigate();
  const { pageId } = useParams<{ pageId?: string }>();
  const [searchParams] = useSearchParams();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // Đồng bộ tab từ địa chỉ URL (vd: /nnn-p3-danh-sach hoặc ?tab=nnn-p3-danh-sach)
  const activeItem = pageId || searchParams.get("tab") || searchParams.get("page") || "dashboard";

  // Hàm chuyển tab và gắn địa chỉ lên thanh URL của trình duyệt
  const handleSelectTab = (itemId: string) => {
    if (itemId === "dashboard") {
      navigate("/");
    } else {
      navigate(`/${itemId}`);
    }
  };

  // Khởi tạo user từ phiên hiện tại (không dùng localStorage, không giới hạn thời gian làm việc)
  const [user, setUser] = useState<AdminSessionUser | null>(() => sessionUser || getAuthSession());
  const [apiUsers, setApiUsers] = useState<User[]>([]);
  const [usersLoading, setUsersLoading] = useState(false);

  useEffect(() => {
    setUser(sessionUser || getAuthSession());
  }, [sessionUser]);

  // Fetch danh sách người dùng từ API khi chọn tab 'nguoi_dung'
  useEffect(() => {
    if (activeItem !== "nguoi_dung") return;
    setUsersLoading(true);
    fetch(API_ENDPOINTS.GET_USERS)
      .then((res) => res.json())
      .then((data: User[]) => setApiUsers(Array.isArray(data) ? data : []))
      .catch(() => setApiUsers([]))
      .finally(() => setUsersLoading(false));
  }, [activeItem]);

  const handleLogout = () => {
    clearAuthSession();
    onLogoutSession?.();
    setUser(null);
    navigate("/dang-nhap", { replace: true });
  };

  // ===== Render main content =====
  const renderContent = () => {
    switch (activeItem) {
      case "dashboard":
        return <Dashboard />;

      case "nguoi_dung": 
      return <NguoiDungList/>;
        
        // if (usersLoading)
        //   return (
        //     <div
        //       style={{
        //         padding: "48px",
        //         textAlign: "center",
        //         color: "var(--text-muted)",
        //         fontSize: "15px",
        //       }}
        //     >
        //       ⏳ Đang tải danh sách người dùng...
        //     </div>
        //   );
        // return (
         
        //   <DataTable
        //     title="Người dùng"
        //     icon="👥"
        //     data={apiUsers || []}
        //     rowKey="id_nguoi_dung"
        //     columns={[
        //       { key: "id_nguoi_dung", label: "ID" },
        //       { key: "ho_ten", label: "Họ tên" },
        //       { key: "ten_dangnhap", label: "Tên đăng nhập" },
        //       {
        //         key: "mat_khau",
        //         label: "Mật khẩu",
        //         render: () => <span>••••••••</span>,
        //       },
        //       { key: "email", label: "Email" },
        //       {
        //         key: "trang_thai",
        //         label: "Trạng thái",
        //         render: (v) => {
        //           const isActive = v == 1 || v === "1";
        //           return (
        //             <span
        //               className={`status-badge ${isActive ? "status-active" : "status-inactive"}`}
        //             >
        //               {isActive ? "● Hoạt động" : "○ Không hoạt động"}
        //             </span>
        //           );
        //         },
        //       },
        //     ]}
        //   />
        // );
              // {
              //   key: "doi_tuong",
              //   label: "Vai trò",
              //   render: (v) => {
              //     const role = String(v);
              //     const roleMap: Record<string, string> = {
              //       hoc_sinh_tieu_hoc: "Học sinh tiểu học",
              //       nguoi_nuoc_ngoai: "Người nước ngoài",
              //       quan_tri: "Quản trị viên",
              //       phu_huynh: "Phụ huynh",
              //     };
              //     const colorMap: Record<string, React.CSSProperties> = {
              //       quan_tri: {
              //         background: "rgba(231,76,60,0.12)",
              //         color: "#c0392b",
              //         border: "1px solid rgba(231,76,60,0.3)",
              //       },
              //       hoc_sinh_tieu_hoc: {
              //         background: "rgba(39,174,96,0.12)",
              //         color: "#1e8449",
              //         border: "1px solid rgba(39,174,96,0.3)",
              //       },
              //       nguoi_nuoc_ngoai: {
              //         background: "rgba(94,184,212,0.12)",
              //         color: "#2471a3",
              //         border: "1px solid rgba(94,184,212,0.3)",
              //       },
              //       phu_huynh: {
              //         background: "rgba(243,156,18,0.12)",
              //         color: "#b7770d",
              //         border: "1px solid rgba(243,156,18,0.3)",
              //       },
              //     };
              //     return (
              //       <span className="status-badge" style={colorMap[role] ?? {}}>
              //         {roleMap[role] || role}
              //       </span>
              //     );
              //   },
              // },
        //     ]}
        //   />
        // );
        case "add-tap-doc":
        return <AddTapDoc />;

        case "vaitro":
          return <VaiTro />;

      case "bai-doc-list":
        return <BaiDocList />;

      case "tuanhoc_lop1":
        return <TuanHocList />;
      
        case "baihoc_lop1":
        return <BaihocLop1List />;

        case "chu_am_van":
        return <ChuAmVanLop1List />;

      // ── Hệ thống, Danh mục & AI/OCR (SQL trực tiếp) ──
      case "nguoi-dung-vai-tro":
        return <NguoiDungVaiTroPage />;
      case "phien-dang-nhap":
        return <PhienDangNhapPage />;
      case "lop-hoc":
        return <LopHocPage />;
      case "chuong-trinh":
        return <ChuongTrinhPage />;
      case "ky-nang-he-thong":
        return <KyNangPage />;
      case "tu-vung-vung-mien":
        return <TuVungVungMienPage />;
      case "am-thanh-tts":
        return <AmThanhTtsPage />;
      case "mau-nhan-dien":
        return <MauNhanDienPage />;
      case "nhan-dien-hinh-anh":
        return <NhanDienHinhAnhPage />;
      case "yeu-cau-ocr":
        return <YeuCauOcrPage />;

      // ── Học sinh tiểu học (SQL trực tiếp) ──
      case "phan-hoc":
        return <PhanHocPage />;
      case "chu-de":
        return <ChuDePage />;
      case "am-thanh-chu-am":
        return <AmThanhChuAmPage />;
      case "doan-van":
        return <DoanVanPage />;
      case "am-thanh-bai-doc":
        return <AmThanhBaiDocPage />;
      case "tu-kho":
        return <TuKhoPage />;
      case "cau-hoi-bai-doc":
        return <CauHoiBaiDocPage />;
      case "luyen-viet-bai":
        return <BaiLuyenVietPage />;
      case "luyen-viet-chu":
        return <ChuLuyenVietPage />;
      case "bai-chinh-ta-hs":
      case "chinh-ta-nghe":
      case "chinh-ta-nho":
        return <BaiChinhTaHsPage />;
      case "ket-qua-chinh-ta-hs":
        return <KetQuaChinhTaHsPage />;
      case "tien-trinh-hoc-sinh":
      case "on-tap-ky-nang":
        return <TienTrinhHocSinhPage />;

      // ── Bảng SQL trực tiếp Người nước ngoài ──
      case "sql-cau-hoi-nn":
      case "cau_hoi_nn":
        return <CauHoiNnSqlPage />;
      case "sql-bai-hoc-nn":
      case "bai_hoc_nn":
        return <BaiHocNnSqlPage />;
      case "sql-ky-nang-nn":
      case "ky_nang_nn":
        return <KyNangNnPage />;
      case "sql-baihoc-phatam-p2":
      case "baihoc_phatam_phan2":
        return <BaiHocPhatAmPhan2Page />;
      case "sql-baihoc-chude-p3":
      case "baihoc_chude_phan3":
        return <BaiHocChuDePhan3Page />;
      case "sql-bai-tap-ky-nang":
      case "bai_tap_ky_nang":
        return <BaiTapKyNangPage />;
      case "sql-tu-vung":
        return <TuVungSqlPage />;
      case "sql-ket-qua-chinh-ta":
      case "ket_qua_chinh_ta":
        return <KetQuaChinhTaNnPage />;
      case "sql-tien-trinh-nn":
      case "tien_trinh_nguoi_nuoc_ngoai":
        return <TienTrinhNguoiNuocNgoaiPage />;
      case "sql-khao-sat-nn":
      case "khao_sat_nguoi_nuoc_ngoai":
        return <KhaoSatNguoiNuocNgoaiPage />;

      // ── Người nước ngoài ──────────────────────────
      case "nnn-tong-quan":
        return <TongQuanNNN />;

      // Trung tâm Lộ trình học 3 Phần (Game Duolingo)
      case "nnn-chuong-trinh":
        return <QuanLyChuongTrinhNN initialPart="chu_de" onNavigateQuiz={(route) => handleSelectTab(route)} />;

      // Phần 1: Ngữ âm và chữ viết
      case "nnn-phan1-ngu-am":
      case "nnn-p1-roadmap":
      case "nnn-p1-danh-sach":
        return <QuanLyChuongTrinhNN initialPart="ngu_am" onNavigateQuiz={(route) => handleSelectTab(route)} />;

      // Phần 2: Luyện phát âm
      case "nnn-phan2-phat-am":
      case "nnn-p2-roadmap":
        return <QuanLyChuongTrinhNN initialPart="phat_am" onNavigateQuiz={(route) => handleSelectTab(route)} />;
      case "nnn-p2-danh-sach":
        return <DanhSachBaiHocP2 onSelectLesson={(id) => handleSelectTab(id)} />;

      // Phần 3: Bài học theo chủ đề
      case "nnn-phan3-chu-de":
      case "nnn-p3-roadmap":
        return <QuanLyChuongTrinhNN initialPart="chu_de" onNavigateQuiz={(route) => handleSelectTab(route)} />;
      case "nnn-p3-danh-sach":
        return <DanhSachChuDeP3 onSelectTopic={(id) => handleSelectTab(id)} />;

      case "nnn-tu-vung":
        return <TuVungNNN />;

      case "nnn-phan-bai":
      case "phan-bai-nn":
        return <PhanBaiNN />;

      case "nnn-ngu-phap":
        return <NguPhapNNN />;

      case "nnn-ket-qua":
        return <KetQuaNNN />;

      // Phần 2 – Bài 4
      case "nnn-p2b4-full":
      case "nnn-phan2-bai4":
        return <Phan2Bai4 defaultTab="full" />;
      case "nnn-p2b4-trac-nghiem":
        return <Phan2Bai4 defaultTab="trac-nghiem" />;
      case "nnn-p2b4-dien-tu":
        return <Phan2Bai4 defaultTab="dien-tu" />;
      case "nnn-p2b4-ngu-phap":
        return <Phan2Bai4 defaultTab="ngu-phap" />;
      case "nnn-p2b4-hoi-thoai":
        return <Phan2Bai4 defaultTab="hoi-thoai" />;
      case "nnn-p2b4-nghe":
        return <Phan2Bai4 defaultTab="nghe" />;

      // Phần 3 – Bài 5
      case "nnn-p3b5-full":
      case "nnn-phan3-bai5":
        return <Phan3Bai5 defaultTab="full" />;
      case "nnn-p3b5-trac-nghiem":
        return <Phan3Bai5 defaultTab="trac-nghiem" />;
      case "nnn-p3b5-dien-tu":
        return <Phan3Bai5 defaultTab="dien-tu" />;
      case "nnn-p3b5-ngu-phap":
        return <Phan3Bai5 defaultTab="ngu-phap" />;
      case "nnn-p3b5-hoi-thoai":
        return <Phan3Bai5 defaultTab="hoi-thoai" />;
      case "nnn-p3b5-nghe":
        return <Phan3Bai5 defaultTab="nghe" />;

      case "ky-nang":
      case "tap-doc":
      case "tap-viet":
      case "nghe-hieu":
      case "noi": {
        const filtered =
          activeItem === "ky-nang"
            ? baiHocList || []
            : (baiHocList || []).filter((b) => {
                const map: Record<string, string> = {
                  "tap-doc": "Tập đọc",
                  "tap-viet": "Tập viết",
                  "nghe-hieu": "Nghe hiểu",
                  noi: "Nói",
                };
                return b.loai_ky_nang === map[activeItem];
              });

        const labels: Record<string, string> = {
          "ky-nang": "Bài học",
          "tap-doc": "Tập đọc",
          "tap-viet": "Tập viết",
          "nghe-hieu": "Nghe hiểu",
          noi: "Nói",
        };
        const icons: Record<string, string> = {
          "ky-nang": "📚",
          "tap-doc": "📖",
          "tap-viet": "✏️",
          "nghe-hieu": "🎧",
          noi: "🎤",
        };

        return (
          <DataTable
            title={labels[activeItem] || "Bài học"}
            icon={icons[activeItem] || "📚"}
            data={filtered}
            columns={[
              { key: "tieu_de", label: "Tiêu đề" },
              { key: "loai_ky_nang", label: "Kỹ năng" },
              { key: "cap_do", label: "Cấp độ" },
              { key: "thoi_luong", label: "Thời lượng" },
              { key: "ngay_tao", label: "Ngày tạo" },
              {
                key: "trang_thai",
                label: "Trạng thái",
                render: (v) => {
                  const isOpen = Number(v) === 1 || v === "active";
                  return (
                    <span
                      className={`status-badge ${isOpen ? "status-active" : "status-inactive"}`}
                    >
                      {isOpen ? "Mở" : "Đóng"}
                    </span>
                  );
                },
              },
            ]}
          />
        );
      }

      case "tu-vung":
        return (
          <DataTable
            title="Từ vựng"
            icon="🔤"
            data={tuVungList || []}
            columns={[
              { key: "tu", label: "Từ" },
              { key: "phien_am", label: "Phiên âm" },
              { key: "nghia", label: "Nghĩa" },
              { key: "cap_do", label: "Cấp độ" },
              { key: "chu_de", label: "Chủ đề" },
              { key: "vi_du", label: "Ví dụ" },
              {
                key: "trang_thai",
                label: "Trạng thái",
                render: (v) => {
                  const isOpen = Number(v) === 1 || v === "active";
                  return (
                    <span
                      className={`status-badge ${isOpen ? "status-active" : "status-inactive"}`}
                    >
                      {isOpen ? "Mở" : "Đóng"}
                    </span>
                  );
                },
              },
            ]}
          />
        );

      case "ngu-phap":
        return (
          <DataTable
            title="Ngữ pháp"
            icon="📋"
            data={nguPhapList || []}
            columns={[
              { key: "tieu_de", label: "Tiêu đề" },
              { key: "cap_do", label: "Cấp độ" },
              { key: "quy_tac", label: "Quy tắc" },
              { key: "vi_du", label: "Ví dụ" },
              {
                key: "trang_thai",
                label: "Trạng thái",
                render: (v) => {
                  const isOpen = Number(v) === 1 || v === "active";
                  return (
                    <span
                      className={`status-badge ${isOpen ? "status-active" : "status-inactive"}`}
                    >
                      {isOpen ? "Mở" : "Đóng"}
                    </span>
                  );
                },
              },
            ]}
          />
        );

      case "bai-kiem-tra":
        return (
          <DataTable
            title="Bài kiểm tra"
            icon="📝"
            data={baiKiemTraList || []}
            columns={[
              { key: "tieu_de", label: "Tiêu đề" },
              { key: "loai", label: "Loại" },
              { key: "thoi_gian", label: "Thời gian (phút)" },
              { key: "so_cau", label: "Số câu" },
              { key: "diem_dat", label: "Điểm đạt" },
              { key: "cap_do", label: "Cấp độ" },
              {
                key: "trang_thai",
                label: "Trạng thái",
                render: (v) => {
                  const isOpen = Number(v) === 1 || v === "active";
                  return (
                    <span
                      className={`status-badge ${isOpen ? "status-active" : "status-inactive"}`}
                    >
                      {isOpen ? "Mở" : "Đóng"}
                    </span>
                  );
                },
              },
            ]}
          />
        );

      case "ket-qua":
        return (
          <DataTable
            title="Kết quả kiểm tra"
            icon="🏆"
            data={ketQuaList || []}
            columns={[
              { key: "nguoi_dung", label: "Học viên" },
              { key: "bai_kiem_tra", label: "Bài kiểm tra" },
              {
                key: "diem",
                label: "Điểm",
                render: (v) => (
                  <span
                    style={{
                      fontWeight: 700,
                      color: Number(v) >= 60 ? "var(--primary-dark)" : "#e74c3c",
                    }}
                  >
                    {String(v)} / 100
                  </span>
                ),
              },
              { key: "thoi_gian_lam", label: "Thời gian" },
              { key: "ngay_thi", label: "Ngày thi" },
              {
                key: "ket_qua",
                label: "Kết quả",
                render: (v) => (
                  <span
                    className={`status-badge ${v === "Đạt" ? "status-active" : "status-inactive"}`}
                  >
                    {v === "Đạt" ? "✓ Đạt" : "✗ Không đạt"}
                  </span>
                ),
              },
            ]}
          />
        );

      default:
        return (
          <div
            className="glass-card"
            style={{ padding: "48px", textAlign: "center" }}
          >
            <div style={{ fontSize: "48px", marginBottom: "16px" }}>🚧</div>
            <div
              style={{
                fontSize: "18px",
                fontWeight: 600,
                color: "var(--text-secondary)",
              }}
            >
              Tính năng đang phát triển
            </div>
            <div
              style={{
                fontSize: "13px",
                color: "var(--text-muted)",
                marginTop: "8px",
              }}
            >
              Nội dung sẽ được cập nhật sớm
            </div>
          </div>
        );
    }
  };

  return (
    <div className="app-layout">
      <Header
        sidebarOpen={sidebarOpen}
        onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
        user={user}
        onLogout={handleLogout}
      />

      <div className="content-wrapper">
        <Sidebar
          isOpen={sidebarOpen}
          activeItem={activeItem}
          onSelect={handleSelectTab}
        />
        <main className="main-content">{renderContent()}</main>
      </div>

      <Footer />
    </div>
  );
}

// ===== Dashboard =====
function Dashboard() {
  const [liveCounts, setLiveCounts] = useState<Record<string, number> | null>(null);

  useEffect(() => {
    fetch(API_ENDPOINTS.DASHBOARD_STATS)
      .then((r) => r.json())
      .then((d) => {
        if (d && typeof d === "object" && !d.error) {
          setLiveCounts(d);
        }
      })
      .catch(() => {});
  }, []);

  const statsToShow = liveCounts
    ? [
        { icon: "👥", value: String(liveCounts.nguoi_dung ?? 0), label: "Người dùng (nguoi_dung)" },
        { icon: "📖", value: String(liveCounts.bai_doc ?? 0), label: "Bài đọc TH (bai_doc)" },
        { icon: "🌏", value: String(liveCounts.bai_hoc_nn ?? 0), label: "Bài học NN (bai_hoc_nn)" },
        { icon: "🔤", value: String(liveCounts.tu_vung ?? 0), label: "Từ vựng (tu_vung)" },
        { icon: "📝", value: String(liveCounts.cau_hoi_nn ?? 0), label: "Câu hỏi NN (cau_hoi_nn)" },
        { icon: "🗺️", value: String(liveCounts.tu_vung_vung_mien ?? 0), label: "Từ vựng vùng miền" },
      ]
    : dashboardStats || [];

  return (
    <div>
      <div className="welcome-section">
        <h1 className="welcome-title"> <img src={"backend/uploads/co_vn2.jpg"} alt="Cờ Việt Nam" width="30" /> Tổng quan hệ thống </h1>
        <p className="welcome-sub">
          Chào mừng đến với Vietnam Language Learning Admin{" "}
          {liveCounts && (
            <span style={{ color: "#15803d", fontWeight: 700, marginLeft: 8 }}>
              🟢 Đã kết nối
            </span>
          )}
        </p>
      </div>

      <div className="stats-grid">
        {statsToShow.map((stat, i) => (
          <div key={i} className="stat-card">
            <div className="stat-icon">{stat.icon}</div>
            <div className="stat-value">{stat.value}</div>
            <div className="stat-label">{stat.label}</div>
          </div>
        ))}
      </div>

      <div
        style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}
      >
        <div className="glass-card" style={{ padding: "24px" }}>
          <h2
            style={{
              fontSize: "15px",
              fontWeight: 700,
              marginBottom: "16px",
              color: "var(--text-primary)",
            }}
          >
            📊 Bài học theo kỹ năng
          </h2>
          {[
            { label: "Tập đọc", count: 18, color: "#5eb8d4" },
            { label: "Tập viết", count: 14, color: "#48cae4" },
            { label: "Nghe hiểu", count: 21, color: "#3a9ab5" },
            { label: "Nói", count: 16, color: "#2c7da0" },
            { label: "Từ vựng", count: 12, color: "#a8d8ea" },
            { label: "Ngữ pháp", count: 5, color: "#d6f0f7" },
          ].map((item) => (
            <div key={item.label} style={{ marginBottom: "12px" }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  fontSize: "13px",
                  marginBottom: "4px",
                }}
              >
                <span
                  style={{ color: "var(--text-secondary)", fontWeight: 500 }}
                >
                  {item.label}
                </span>
                <span style={{ color: "var(--text-primary)", fontWeight: 700 }}>
                  {item.count}
                </span>
              </div>
              <div
                style={{
                  height: "6px",
                  background: "var(--primary-pale)",
                  borderRadius: "4px",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    height: "100%",
                    width: `${(item.count / 21) * 100}%`,
                    background: item.color,
                    borderRadius: "4px",
                    transition: "width 0.8s ease",
                  }}
                />
              </div>
            </div>
          ))}
        </div>

        <div className="glass-card" style={{ padding: "24px" }}>
          <h2
            style={{
              fontSize: "15px",
              fontWeight: 700,
              marginBottom: "16px",
              color: "var(--text-primary)",
            }}
          >
            🏆 Kết quả kiểm tra gần đây
          </h2>
          {(ketQuaList || []).slice(0, 5).map((kq, idx) => (
            <div
              key={idx}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "10px 0",
                borderBottom: "1px solid var(--border)",
              }}
            >
              <div>
                <div
                  style={{
                    fontSize: "13px",
                    fontWeight: 600,
                    color: "var(--text-primary)",
                  }}
                >
                  {kq.nguoi_dung}
                </div>
                <div style={{ fontSize: "11px", color: "var(--text-muted)" }}>
                  {kq.bai_kiem_tra}
                </div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div
                  style={{
                    fontSize: "14px",
                    fontWeight: 800,
                    color: Number(kq.diem) >= 60 ? "var(--primary-dark)" : "#e74c3c",
                  }}
                >
                  {kq.diem}đ
                </div>
                <span
                  className={`status-badge ${kq.ket_qua === "Đạt" ? "status-active" : "status-inactive"}`}
                >
                  {kq.ket_qua}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}