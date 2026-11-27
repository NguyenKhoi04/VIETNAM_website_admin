import SqlTableManager from '../../components/SqlTableManager'

const LOP_FK = {
  table: 'lop_hoc',
  valueKey: 'id',
  labelBuilder: (r: Record<string, any>) => r.ten_lop || `Lớp ${r.id}`,
}

export default function PhanHocPage() {
  return (
    <SqlTableManager
      tableName="phan_hoc"
      title="Quản lý Phần học theo Lớp"
      icon="📂"
      description="Cấu trúc Phần 1 (Đọc âm, từ, câu) và Phần 2 (Đoạn văn) của từng khối lớp tiểu học (Bảng phan_hoc)"
      primaryKey="id"
      filters={[
        { key: 'lop_id', label: 'Khối lớp', fk: LOP_FK },
      ]}
      columns={[
        { key: 'lop_id', label: 'Lớp học', sqlType: 'tinyint', type: 'fk', required: true, fk: LOP_FK },
        { key: 'so_phan', label: 'Số phần (1 hoặc 2)', sqlType: 'tinyint', type: 'number', required: true, defaultValue: 1 },
        { key: 'ten_phan', label: 'Tên phần học', sqlType: 'varchar(100)', type: 'text', required: true, placeholder: 'vd: Đọc âm, từ, câu / Đoạn văn' },
        { key: 'mo_ta', label: 'Mô tả chi tiết phần học', sqlType: 'text', type: 'textarea', longText: true, rows: 10, minWidth: 420 },
      ]}
    />
  )
}

