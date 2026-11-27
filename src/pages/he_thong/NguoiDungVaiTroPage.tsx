import SqlTableManager from '../../components/SqlTableManager'

const USER_FK = {
  table: 'nguoi_dung',
  valueKey: 'id_nguoi_dung',
  labelBuilder: (r: Record<string, any>) => `${r.ten_dangnhap} – ${r.ho_ten}`,
}

const ROLE_FK = {
  table: 'vai_tro',
  valueKey: 'id',
  labelBuilder: (r: Record<string, any>) => `${r.ten_vn} (${r.ma})`,
}

export default function NguoiDungVaiTroPage() {
  return (
    <SqlTableManager
      tableName="nguoi_dung_vai_tro"
      title="Phân quyền Người dùng – Vai trò"
      icon="🔐"
      description="Quản lý liên kết tài khoản người dùng với vai trò trong hệ thống (Bảng nguoi_dung_vai_tro)"
      primaryKey="id"
      filters={[
        { key: 'vai_tro_id', label: 'Vai trò', fk: ROLE_FK },
      ]}
      columns={[
        { key: 'nguoi_dung_id', label: 'Người dùng', sqlType: 'int', type: 'fk', required: true, fk: USER_FK },
        { key: 'vai_tro_id', label: 'Vai trò', sqlType: 'tinyint', type: 'fk', required: true, fk: ROLE_FK },
        { key: 'ngay_chon', label: 'Ngày gán vai trò', sqlType: 'datetime', type: 'datetime', readOnly: true },
      ]}
    />
  )
}

