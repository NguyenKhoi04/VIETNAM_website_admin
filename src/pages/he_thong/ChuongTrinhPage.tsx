import SqlTableManager from '../../components/SqlTableManager'

export default function ChuongTrinhPage() {
  return (
    <SqlTableManager
      tableName="chuong_trinh"
      title="Quản lý Chương trình học"
      icon="🎓"
      description="Quản lý danh mục chương trình đào tạo cho Học sinh tiểu học và Người nước ngoài (Bảng chuong_trinh)"
      primaryKey="id_chuong_trinh"
      filters={[
        {
          key: 'doi_tuong',
          label: 'Đối tượng',
          options: [
            { value: 'hoc_sinh_tieu_hoc', label: 'Học sinh tiểu học' },
            { value: 'nguoi_nuoc_ngoai', label: 'Người nước ngoài' },
          ],
        },
        {
          key: 'trang_thai',
          label: 'Trạng thái',
          options: [
            { value: 1, label: 'Đang mở (1)' },
            { value: 0, label: 'Tạm đóng (0)' },
          ],
        },
      ]}
      columns={[
        { key: 'ten_chuong_trinh', label: 'Tên chương trình', sqlType: 'varchar(300)', type: 'textarea', longText: true, rows: 10, minWidth: 340, required: true },
        {
          key: 'doi_tuong',
          label: 'Đối tượng học',
          sqlType: 'varchar(50)',
          type: 'enum',
          required: true,
          enumOptions: [
            { value: 'hoc_sinh_tieu_hoc', label: 'Học sinh tiểu học' },
            { value: 'nguoi_nuoc_ngoai', label: 'Người nước ngoài' },
          ],
        },
        { key: 'lop', label: 'Khối lớp', sqlType: 'tinyint', type: 'number', placeholder: '1, 2, 3 hoặc để trống' },
        { key: 'mo_ta', label: 'Mô tả chi tiết chương trình', sqlType: 'text', type: 'textarea', longText: true, rows: 12, minWidth: 400 },
        { key: 'anh_bia', label: 'Ảnh bìa', sqlType: 'varchar(500)', type: 'image' },
        { key: 'thu_tu', label: 'Thứ tự', sqlType: 'tinyint', type: 'number', defaultValue: 1 },
        { key: 'trang_thai', label: 'Trạng thái', sqlType: 'tinyint(1)', type: 'boolean', defaultValue: 1 },
      ]}
    />
  )
}

