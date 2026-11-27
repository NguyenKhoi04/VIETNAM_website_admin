import SqlTableManager from '../../components/SqlTableManager'

const USER_FK = {
  table: 'nguoi_dung',
  valueKey: 'id_nguoi_dung',
  labelBuilder: (r: Record<string, any>) => `${r.ten_dangnhap} – ${r.ho_ten}`,
}

export default function PhienDangNhapPage() {
  return (
    <SqlTableManager
      tableName="phien_dang_nhap"
      title="Quản lý Phiên đăng nhập"
      icon="🔑"
      description="Theo dõi JWT/Session token, thiết bị và trạng thái phiên đăng nhập người dùng (Bảng phien_dang_nhap)"
      primaryKey="id"
      filters={[
        {
          key: 'con_hoat_dong',
          label: 'Trạng thái phiên',
          options: [
            { value: 1, label: 'Đang hoạt động (1)' },
            { value: 0, label: 'Đã hết hạn / Đăng xuất (0)' },
          ],
        },
      ]}
      columns={[
        { key: 'nguoi_dung_id', label: 'Người dùng', sqlType: 'int', type: 'fk', required: true, fk: USER_FK },
        { key: 'token', label: 'JWT / Session Token', sqlType: 'varchar(500)', type: 'textarea', longText: true, rows: 10, minWidth: 380, required: true },
        { key: 'thiet_bi', label: 'Thiết bị', sqlType: 'varchar(200)', type: 'textarea', longText: true, rows: 10, minWidth: 280 },
        { key: 'he_dieu_hanh', label: 'Hệ điều hành', sqlType: 'varchar(100)', type: 'text', placeholder: 'Android / iOS / Windows' },
        { key: 'dia_chi_ip', label: 'Địa chỉ IP', sqlType: 'varchar(50)', type: 'text' },
        { key: 'ngay_tao', label: 'Ngày tạo', sqlType: 'datetime', type: 'datetime', readOnly: true },
        { key: 'ngay_het_han', label: 'Ngày hết hạn', sqlType: 'datetime', type: 'text', placeholder: 'YYYY-MM-DD HH:MM:SS' },
        { key: 'con_hoat_dong', label: 'Còn hoạt động', sqlType: 'tinyint(1)', type: 'boolean', defaultValue: 1 },
      ]}
    />
  )
}

