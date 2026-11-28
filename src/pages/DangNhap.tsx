import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { API_ENDPOINTS } from "../config/apiConfig";
import {
  AdminSessionUser,
  clearAuthSession,
  saveAuthSession,
} from "../utils/authSession";

interface DangNhapProps {
  onLogin?: (user: AdminSessionUser) => void;
}

export default function DangNhap({ onLogin }: DangNhapProps) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Mỗi lần ra màn hình đăng nhập đều xóa sạch phiên cũ để bắt buộc xác thực lại
  useEffect(() => {
    clearAuthSession();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const cleanUsername = username.trim();
    if (!cleanUsername || !password) {
      setError("Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu!");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(API_ENDPOINTS.LOGIN, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ten_dangnhap: cleanUsername,
          mat_khau: password,
        }),
      });

      const data = await response.json();

      if (response.ok && response.status === 200 && data?.user) {
        // Đăng nhập thành công → chỉ lưu phiên tạm (KHÔNG lưu localStorage, KHÔNG giới hạn thời gian làm việc)
        const sessionUser: AdminSessionUser = {
          id: data.user.id,
          name: data.user.ho_ten || data.user.ten_dangnhap || "Quản trị viên",
          username: data.user.ten_dangnhap || cleanUsername,
        };
        saveAuthSession(sessionUser);
        onLogin?.(sessionUser);
        navigate("/", { replace: true });
      } else {
        setError(data?.message || "Tên đăng nhập hoặc mật khẩu không đúng!");
      }
    } catch {
      setError("Không thể kết nối đến server MySQL. Vui lòng kiểm tra backend cổng 5000!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-logo">
          <div className="login-logo-icon">🇻🇳</div>
          <h1 className="login-title">Vietnam Admin</h1>
          <p className="login-subtitle">Hệ thống quản trị học tiếng Việt</p>
        </div>

        <form onSubmit={handleSubmit} autoComplete="off">
          <div className="form-group">
            <label htmlFor="username-input" className="form-label">
              Tên đăng nhập
            </label>
            <div className="form-input-wrap">
              <input
                id="username-input"
                type="text"
                name="admin_username_no_autofill"
                autoComplete="off"
                className="form-input"
                placeholder="Nhập tên đăng nhập..."
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                autoFocus
              />
              <span className="form-input-icon" style={{ cursor: "default" }}>
                👤
              </span>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="password-input" className="form-label">
              Mật khẩu
            </label>
            <div className="form-input-wrap">
              <input
                id="password-input"
                type={showPass ? "text" : "password"}
                name="admin_password_no_autofill"
                autoComplete="new-password"
                className="form-input"
                placeholder="Nhập mật khẩu..."
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <span
                id="toggle-password-btn"
                className="form-input-icon"
                onClick={() => setShowPass(!showPass)}
                title={showPass ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
              >
                {showPass ? "🙈" : "👁️"}
              </span>
            </div>
          </div>

          {error && (
            <div
              style={{
                padding: "10px 14px",
                background: "rgba(231,76,60,0.08)",
                border: "1px solid rgba(231,76,60,0.25)",
                borderRadius: "var(--radius-sm)",
                color: "#c0392b",
                fontSize: "13px",
                marginBottom: "12px",
                display: "flex",
                alignItems: "center",
                gap: "8px",
              }}
            >
              ⚠️ {error}
            </div>
          )}

          <button
            id="login-submit-btn"
            type="submit"
            className="login-btn"
            disabled={loading}
          >
            {loading ? (
              <span className="animate-pulse">Đang xác thực...</span>
            ) : (
              "🔐 Đăng nhập"
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
