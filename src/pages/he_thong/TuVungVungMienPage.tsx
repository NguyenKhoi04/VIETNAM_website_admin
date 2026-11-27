import SqlTableManager from '../../components/SqlTableManager'

export default function TuVungVungMienPage() {
  return (
    <SqlTableManager
      tableName="tu_vung_vung_mien"
      title="Từ điển Từ vựng Vùng miền (Bắc – Trung – Nam)"
      icon="🗺️"
      description="Quản lý đối chiếu phương ngữ 3 miền Bắc – Trung – Nam, từ đồng nghĩa và ngữ cảnh sử dụng (Bảng tu_vung_vung_mien)"
      primaryKey="id"
      filters={[
        {
          key: 'danh_muc',
          label: 'Danh mục',
          options: [
            { value: 'Gia đình', label: 'Gia đình' },
            { value: 'Ẩm thực', label: 'Ẩm thực' },
            { value: 'Đồ vật', label: 'Đồ vật' },
            { value: 'Động vật', label: 'Động vật' },
            { value: 'Tự nhiên', label: 'Tự nhiên' },
            { value: 'Giao tiếp', label: 'Giao tiếp' },
          ],
        },
      ]}
      columns={[
        { key: 'danh_muc', label: 'Danh mục', sqlType: 'varchar(100)', type: 'text', required: true, placeholder: 'Gia đình, Ẩm thực, Đồ vật...' },
        { key: 'tu_mien_bac', label: 'Từ Miền Bắc', sqlType: 'varchar(150)', type: 'text', required: true },
        { key: 'tu_mien_trung', label: 'Từ Miền Trung', sqlType: 'varchar(150)', type: 'text', required: true },
        { key: 'tu_mien_nam', label: 'Từ Miền Nam', sqlType: 'varchar(150)', type: 'text', required: true },
        { key: 'tu_dong_nghia_khac', label: 'Từ đồng nghĩa khác', sqlType: 'varchar(255)', type: 'textarea', longText: true, rows: 10, minWidth: 320 },
        { key: 'ghi_chu_ngu_canh', label: 'Ghi chú ngữ cảnh sử dụng', sqlType: 'varchar(255)', type: 'textarea', longText: true, rows: 10, minWidth: 380 },
      ]}
    />
  )
}

