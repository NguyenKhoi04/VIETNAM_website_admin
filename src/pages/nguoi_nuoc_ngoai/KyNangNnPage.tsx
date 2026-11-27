import SqlTableManager from '../../components/SqlTableManager'

const PARENT_SKILL_FK = {
  table: 'ky_nang_nn',
  valueKey: 'id',
  labelBuilder: (r: Record<string, any>) => `${r.ky_hieu}. ${r.ten_ky_nang_vn} (${r.ten_ky_nang_en})`,
}

export default function KyNangNnPage() {
  return (
    <SqlTableManager
      tableName="ky_nang_nn"
      title="Danh mục 6 Kỹ năng & Tiểu mục (Người nước ngoài)"
      icon="🎯"
      description="Quản lý cây danh mục 6 kỹ năng chính (1..6) và các tiểu mục con (1.1, 1.2, 1.3, 3.1, 3.2) dành cho người nước ngoài (Bảng ky_nang_nn)"
      primaryKey="id"
      filters={[
        {
          key: 'trang_thai',
          label: 'Trạng thái',
          options: [
            { value: 1, label: 'Đang hoạt động (1)' },
            { value: 0, label: 'Tạm ẩn (0)' },
          ],
        },
      ]}
      columns={[
        { key: 'parent_id', label: 'Kỹ năng cha (NULL = Kỹ năng chính)', sqlType: 'int', type: 'fk', fk: PARENT_SKILL_FK },
        { key: 'ky_hieu', label: 'Ký hiệu mục', sqlType: 'varchar(10)', type: 'text', required: true, placeholder: '1, 1.1, 2, 3.1...' },
        { key: 'ma_ky_nang', label: 'Mã kỹ năng', sqlType: 'varchar(50)', type: 'text', required: true, placeholder: 'phat_am, tap_doc...' },
        { key: 'ten_ky_nang_vn', label: 'Tên kỹ năng Tiếng Việt', sqlType: 'varchar(200)', type: 'textarea', longText: true, rows: 10, minWidth: 300, required: true },
        { key: 'ten_ky_nang_en', label: 'Tên kỹ năng Tiếng Anh', sqlType: 'varchar(200)', type: 'textarea', longText: true, rows: 10, minWidth: 300, required: true },
        { key: 'icon', label: 'Icon', sqlType: 'varchar(100)', type: 'text' },
        { key: 'thu_tu', label: 'Thứ tự', sqlType: 'tinyint', type: 'number', defaultValue: 1 },
        { key: 'trang_thai', label: 'Trạng thái', sqlType: 'tinyint(1)', type: 'boolean', defaultValue: 1 },
      ]}
    />
  )
}

