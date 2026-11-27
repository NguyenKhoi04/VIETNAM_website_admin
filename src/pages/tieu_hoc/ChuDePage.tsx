import SqlTableManager from '../../components/SqlTableManager'

const LOP_FK = {
  table: 'lop_hoc',
  valueKey: 'id',
  labelBuilder: (r: Record<string, any>) => r.ten_lop || `Lớp ${r.id}`,
}

export default function ChuDePage() {
  return (
    <SqlTableManager
      tableName="chu_de"
      title="Chủ đề Bài học Tiểu học"
      icon="🏷️"
      description="Quản lý danh sách chủ đề tập đọc theo từng khối lớp 1, 2, 3 (Bảng chu_de)"
      primaryKey="id"
      filters={[
        { key: 'lop_id', label: 'Khối lớp', fk: LOP_FK },
      ]}
      columns={[
        { key: 'lop_id', label: 'Lớp học', sqlType: 'tinyint', type: 'fk', required: true, fk: LOP_FK },
        { key: 'so_chu_de', label: 'Số thứ tự chủ đề', sqlType: 'tinyint', type: 'number', required: true, defaultValue: 1 },
        { key: 'ten_chu_de', label: 'Tên chủ đề', sqlType: 'varchar(200)', type: 'textarea', longText: true, rows: 10, minWidth: 320, required: true },
        { key: 'hinh_anh', label: 'Hình ảnh chủ đề', sqlType: 'varchar(500)', type: 'image' },
        { key: 'thu_tu', label: 'Thứ tự hiển thị', sqlType: 'tinyint', type: 'number', defaultValue: 1 },
      ]}
    />
  )
}

