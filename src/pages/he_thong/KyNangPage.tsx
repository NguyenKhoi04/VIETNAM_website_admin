import SqlTableManager from '../../components/SqlTableManager'

export default function KyNangPage() {
  return (
    <SqlTableManager
      tableName="ky_nang"
      title="Danh mục Kỹ năng Hệ thống"
      icon="🧭"
      description="Quản lý danh sách kỹ năng Nghe, Nói, Đọc, Viết, Chính tả, Ôn tập toàn hệ thống (Bảng ky_nang)"
      primaryKey="id_ky_nang"
      filters={[
        {
          key: 'lop',
          label: 'Lớp',
          options: [
            { value: 1, label: 'Lớp 1' },
            { value: 2, label: 'Lớp 2' },
            { value: 3, label: 'Lớp 3' },
          ],
        },
      ]}
      columns={[
        { key: 'ma_ky_nang', label: 'Mã kỹ năng', sqlType: 'varchar(50)', type: 'text', required: true, placeholder: 'vd: nghe, noi, hsdoc1...' },
        { key: 'ten_ky_nang', label: 'Tên kỹ năng', sqlType: 'varchar(150)', type: 'text', required: true },
        { key: 'mo_ta', label: 'Mô tả kỹ năng', sqlType: 'text', type: 'textarea', longText: true, rows: 10, minWidth: 380 },
        { key: 'icon', label: 'Biểu tượng (Icon)', sqlType: 'varchar(100)', type: 'text', placeholder: '📖, ✍️, 🎧...' },
        { key: 'lop', label: 'Lớp áp dụng', sqlType: 'tinyint', type: 'number', placeholder: '1, 2, 3 hoặc để trống' },
        { key: 'url_link', label: 'Screen / URL Link', sqlType: 'varchar(200)', type: 'textarea', longText: true, rows: 10, minWidth: 280 },
      ]}
    />
  )
}

