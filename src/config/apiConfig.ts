// src/config/apiConfig.ts

function resolveBaseUrl(): string {
  if (typeof window !== 'undefined') {
    const host = window.location.hostname;
    if (host === 'localhost' || host === '127.0.0.1') {
      return 'http://localhost:5000';
    }
    if (import.meta.env.VITE_API_URL) {
      return import.meta.env.VITE_API_URL;
    }
    return `${window.location.protocol}//${host}:5000`;
  }
  return import.meta.env.VITE_API_URL || 'http://localhost:5000';
}

const BASE_URL: string = resolveBaseUrl();

export const API_ENDPOINTS = {
  GET_STATUS: `${BASE_URL}/api/status`,
  DASHBOARD_STATS: `${BASE_URL}/api/dashboard-stats`,
  SQL_TABLE: (table: string) => `${BASE_URL}/api/sql/${table}`,

  LOGIN: `${BASE_URL}/api/login`,
  REGISTER: `${BASE_URL}/api/register`,
  GET_ROLES: `${BASE_URL}/api/roles`,
  GET_USER: `${BASE_URL}/api/user`,
  GET_USER_INFO: `${BASE_URL}/api/user-info`,
  GET_USERS: `${BASE_URL}/api/users`,
  GET_CLASSES: `${BASE_URL}/api/classes`,
  GET_PROGRAM_NAME: `${BASE_URL}/api/program-name`,
  GET_SKILLS: `${BASE_URL}/api/skills`,

  // ── Bài đọc & các bảng phụ ──
  GET_BAI_DOC: `${BASE_URL}/api/bai-doc`,
  GET_DOAN_VAN: `${BASE_URL}/api/doan-van`,
  GET_AM_THANH_BAI_DOC: `${BASE_URL}/api/am-thanh-bai-doc`,
  GET_TU_KHO: `${BASE_URL}/api/tu-kho`,
  GET_CAU_HOI_BAI_DOC: `${BASE_URL}/api/cau-hoi-bai-doc`,

  // ── Người nước ngoài (bai_hoc_nn, phan_bai_nn, bai_tap_ky_nang, tu_vung, cau_hoi_nn) ──
  BAI_HOC_NN: `${BASE_URL}/api/bai-hoc-nn`,
  PHAN_BAI_NN: `${BASE_URL}/api/phan-bai-nn`,
  BAI_TAP_KY_NANG: `${BASE_URL}/api/bai-tap-ky-nang`,
  TU_VUNG_NN: `${BASE_URL}/api/tu-vung`,
  CAU_HOI_NN: `${BASE_URL}/api/cau-hoi-nn`,
  KY_NANG_NN: `${BASE_URL}/api/ky-nang-nn`,
  KET_QUA_CHINH_TA: `${BASE_URL}/api/ket-qua-chinh-ta`,
} as const;

export type ApiEndpointKey = keyof typeof API_ENDPOINTS;

export default BASE_URL;
