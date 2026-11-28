// src/utils/authSession.ts
// Quản lý phiên đăng nhập:
// 1. Mỗi lần ra ngoài (đóng tab, tắt trình duyệt, rời địa chỉ web sang trang khác rồi quay lại, hoặc ra /dang-nhap) đều bắt buộc đăng nhập lại.
// 2. Chuyển sang tab khác để copy dữ liệu hoặc nhấn F5 tải lại trang khi đang làm việc vẫn giữ nguyên phiên.
// 3. Tuyệt đối KHÔNG cài thời gian làm việc / KHÔNG tự động hết hạn khi đang ở trong trang quản trị.

export interface AdminSessionUser {
  id?: number
  name: string
  username: string
}

const SESSION_KEY = 'admin_session_user'
const LEGACY_LOCAL_KEY = 'admin_user'

declare global {
  interface Window {
    __VIETNAM_ADMIN_BOOT_CHECKED__?: boolean
  }
}

export function clearAuthSession(): void {
  if (typeof window === 'undefined') return
  try {
    window.sessionStorage.removeItem(SESSION_KEY)
    window.localStorage.removeItem(LEGACY_LOCAL_KEY)
  } catch {
    // ignore storage errors
  }
}

export function saveAuthSession(user: AdminSessionUser): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.removeItem(LEGACY_LOCAL_KEY)
    // Lưu không kèm bất kỳ mốc thời gian hết hạn (timeout/expiry) nào
    window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(user))
  } catch {
    // ignore storage errors
  }
}

export function getAuthSession(): AdminSessionUser | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.sessionStorage.getItem(SESSION_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (parsed && parsed.name && parsed.username) {
      return parsed as AdminSessionUser
    }
    return null
  } catch {
    return null
  }
}

// Khởi tạo chính sách phiên đúng 1 lần cho mỗi vòng đời tài liệu (document)
;(function initSessionPolicyOnBoot() {
  if (typeof window === 'undefined') return
  if (window.__VIETNAM_ADMIN_BOOT_CHECKED__) return
  window.__VIETNAM_ADMIN_BOOT_CHECKED__ = true

  // Xóa bỏ hoàn toàn phiên lưu vĩnh viễn cũ trong localStorage (nếu có)
  try {
    window.localStorage.removeItem(LEGACY_LOCAL_KEY)
  } catch {
    // ignore
  }

  try {
    const navEntries = window.performance?.getEntriesByType?.('navigation') as
      | PerformanceNavigationTiming[]
      | undefined
    const navType = navEntries && navEntries.length > 0 ? navEntries[0].type : 'navigate'

    // Chỉ giữ phiên khi người dùng nhấn F5 / Reload ngay trên trang đang làm việc.
    // Mọi trường hợp mới mở tab, gõ lại địa chỉ sau khi ra ngoài, hoặc Back/Forward từ trang ngoài vào đều phải đăng nhập lại.
    if (navType !== 'reload') {
      window.sessionStorage.removeItem(SESSION_KEY)
    }
  } catch {
    window.sessionStorage.removeItem(SESSION_KEY)
  }

  // Nếu trình duyệt khôi phục từ bộ nhớ đệm bfcache khi bấm Back/Forward từ website khác quay lại -> xóa phiên ngay
  window.addEventListener('pageshow', (event: PageTransitionEvent) => {
    if (event.persisted) {
      clearAuthSession()
      if (window.location.pathname !== '/dang-nhap' && window.location.pathname !== '/login') {
        window.location.replace('/dang-nhap')
      }
    }
  })
})()

