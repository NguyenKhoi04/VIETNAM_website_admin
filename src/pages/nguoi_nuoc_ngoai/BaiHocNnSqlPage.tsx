import SqlTableManager from '../../components/SqlTableManager'

export default function BaiHocNnSqlPage() {
  return (
    <SqlTableManager
      tableName="bai_hoc_nn"
      title="Bảng Bài học Người nước ngoài (Trực tiếp SQL)"
      icon="📚"
      description="Quản lý toàn bộ cột gốc của bảng bai_hoc_nn trong MySQL (Ngữ âm, Phát âm, Chủ đề & Tọa độ bản đồ Duolingo)"
      primaryKey="id"
      filters={[
        {
          key: 'loai_phan',
          label: 'Loại phần',
          options: [
            { value: 'ngu_am', label: 'Phần 1 – Ngữ âm (ngu_am)' },
            { value: 'phat_am', label: 'Phần 2 – Phát âm (phat_am)' },
            { value: 'chu_de', label: 'Phần 3 – Chủ đề (chu_de)' },
          ],
        },
        {
          key: 'cap_do',
          label: 'Cấp độ CEFR',
          options: [
            { value: 'A1', label: 'A1' },
            { value: 'A2', label: 'A2' },
            { value: 'B1', label: 'B1' },
            { value: 'B2', label: 'B2' },
            { value: 'C1', label: 'C1' },
            { value: 'C2', label: 'C2' },
          ],
        },
        {
          key: 'trang_thai',
          label: 'Trạng thái',
          options: [
            { value: 1, label: 'Mở' },
            { value: 0, label: 'Đóng' },
          ],
        },
      ]}
      columns={[
        {
          key: 'loai_phan',
          label: 'Loại phần',
          sqlType: 'enum',
          type: 'enum',
          required: true,
          defaultValue: 'chu_de',
          enumOptions: [
            { value: 'ngu_am', label: 'Ngữ âm (ngu_am)' },
            { value: 'phat_am', label: 'Phát âm (phat_am)' },
            { value: 'chu_de', label: 'Chủ đề (chu_de)' },
          ],
        },
        { key: 'ma_bai', label: 'Mã bài', sqlType: 'varchar(20)', type: 'text', required: true, placeholder: 'P001, C001...' },
        { key: 'bo_bai', label: 'Bộ bài', sqlType: 'tinyint', type: 'number', defaultValue: 1 },
        { key: 'so_bai', label: 'Số bài', sqlType: 'tinyint', type: 'number', defaultValue: 1 },
        { key: 'ten_bai_vn', label: 'Tên bài Tiếng Việt', sqlType: 'varchar(300)', type: 'textarea', longText: true, rows: 10, minWidth: 340, required: true },
        { key: 'ten_bai_en', label: 'Tên bài Tiếng Anh', sqlType: 'varchar(300)', type: 'textarea', longText: true, rows: 10, minWidth: 320, required: true },
        { key: 'mo_ta_vn', label: 'Mô tả Tiếng Việt', sqlType: 'text', type: 'textarea', longText: true, rows: 10, minWidth: 380 },
        { key: 'mo_ta_en', label: 'Mô tả Tiếng Anh', sqlType: 'text', type: 'textarea', longText: true, rows: 10, minWidth: 380 },
        {
          key: 'cap_do',
          label: 'Cấp độ CEFR',
          sqlType: 'enum',
          type: 'enum',
          defaultValue: 'A1',
          enumOptions: [
            { value: 'A1', label: 'A1' },
            { value: 'A2', label: 'A2' },
            { value: 'B1', label: 'B1' },
            { value: 'B2', label: 'B2' },
            { value: 'C1', label: 'C1' },
            { value: 'C2', label: 'C2' },
          ],
        },
        { key: 'roadmap_x', label: 'Tọa độ X (Duolingo)', sqlType: 'float', type: 'number', defaultValue: 50 },
        { key: 'roadmap_y', label: 'Tọa độ Y (Duolingo)', sqlType: 'float', type: 'number', defaultValue: 50 },
        { key: 'thu_tu', label: 'Thứ tự', sqlType: 'tinyint', type: 'number', defaultValue: 1 },
        { key: 'trang_thai', label: 'Trạng thái', sqlType: 'tinyint(1)', type: 'boolean', defaultValue: 1 },
      ]}
    />
  )
}

