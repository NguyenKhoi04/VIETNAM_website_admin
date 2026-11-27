import SqlTableManager from '../../components/SqlTableManager'

const LOP_FK = {
  table: 'lop_hoc',
  valueKey: 'id',
  labelBuilder: (r: Record<string, any>) => r.ten_lop || `Lớp ${r.id}`,
}

export default function BaiLuyenVietPage() {
  return (
    <SqlTableManager
      tableName="bai_luyen_viet"
      title="Quản lý Bài Luyện viết"
      icon="📓"
      description="Danh sách các bài tập viết nét cơ bản, chữ thường, chữ hoa và từ ghép theo tuần (Bảng bai_luyen_viet)"
      primaryKey="id"
      filters={[
        { key: 'lop_id', label: 'Khối lớp', fk: LOP_FK },
      ]}
      columns={[
        { key: 'lop_id', label: 'Lớp học', sqlType: 'tinyint', type: 'fk', required: true, fk: LOP_FK },
        { key: 'tuan_so', label: 'Tuần học', sqlType: 'tinyint', type: 'number', defaultValue: 1 },
        { key: 'ten_bai', label: 'Tên bài luyện viết', sqlType: 'varchar(200)', type: 'textarea', longText: true, rows: 10, minWidth: 340, required: true },
        { key: 'mo_ta', label: 'Mô tả / Hướng dẫn viết', sqlType: 'text', type: 'textarea', longText: true, rows: 12, minWidth: 420 },
        { key: 'thu_tu', label: 'Thứ tự', sqlType: 'tinyint', type: 'number', defaultValue: 1 },
      ]}
    />
  )
}

