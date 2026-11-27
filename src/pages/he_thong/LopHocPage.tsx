import SqlTableManager from '../../components/SqlTableManager'

export default function LopHocPage() {
  return (
    <SqlTableManager
      tableName="lop_hoc"
      title="Danh mục Lớp học"
      icon="🏫"
      description="Quản lý danh sách các khối lớp tiểu học trong hệ thống (Bảng lop_hoc)"
      primaryKey="id"
      columns={[
        { key: 'ten_lop', label: 'Tên lớp học', sqlType: 'varchar(20)', type: 'text', required: true, placeholder: 'vd: Lớp 1, Lớp 2, Lớp 3' },
      ]}
    />
  )
}

