import SqlTableManager from '../../components/SqlTableManager'

const USER_FK = {
  table: 'nguoi_dung',
  valueKey: 'id_nguoi_dung',
  labelBuilder: (r: Record<string, any>) => `${r.ten_dangnhap} – ${r.ho_ten}`,
}

export default function NhanDienHinhAnhPage() {
  return (
    <SqlTableManager
      tableName="nhan_dien_hinh_anh"
      title="Lịch sử Nhận diện Hình ảnh AI"
      icon="📷"
      description="Quản lý kết quả AI nhận diện vật thể từ ảnh chụp sang chữ viết và âm thanh (Bảng nhan_dien_hinh_anh)"
      primaryKey="id"
      filters={[
        {
          key: 'loai_doi_tuong',
          label: 'Đối tượng',
          options: [
            { value: 'hoc_sinh_lop1', label: 'Học sinh Lớp 1' },
            { value: 'hoc_sinh_lop2', label: 'Học sinh Lớp 2' },
            { value: 'hoc_sinh_lop3', label: 'Học sinh Lớp 3' },
            { value: 'nguoi_nuoc_ngoai', label: 'Người nước ngoài' },
          ],
        },
        {
          key: 'trang_thai',
          label: 'Trạng thái',
          options: [
            { value: 'cho_xu_ly', label: 'Chờ xử lý' },
            { value: 'dang_xu_ly', label: 'Đang xử lý' },
            { value: 'hoan_thanh', label: 'Hoàn thành' },
            { value: 'loi', label: 'Lỗi' },
          ],
        },
      ]}
      columns={[
        { key: 'nguoi_dung_id', label: 'Người dùng', sqlType: 'int', type: 'fk', required: true, fk: USER_FK },
        {
          key: 'loai_doi_tuong',
          label: 'Loại đối tượng',
          sqlType: 'enum',
          type: 'enum',
          required: true,
          enumOptions: [
            { value: 'hoc_sinh_lop1', label: 'Học sinh Lớp 1' },
            { value: 'hoc_sinh_lop2', label: 'Học sinh Lớp 2' },
            { value: 'hoc_sinh_lop3', label: 'Học sinh Lớp 3' },
            { value: 'nguoi_nuoc_ngoai', label: 'Người nước ngoài' },
          ],
        },
        { key: 'duong_dan_anh', label: 'Ảnh người dùng tải lên', sqlType: 'varchar(500)', type: 'image', required: true },
        { key: 'doi_tuong_nhan', label: 'Đối tượng AI nhận diện', sqlType: 'varchar(300)', type: 'textarea', longText: true, rows: 10, minWidth: 320 },
        { key: 'ten_tv', label: 'Tên Tiếng Việt', sqlType: 'varchar(300)', type: 'textarea', longText: true, rows: 10, minWidth: 280 },
        { key: 'ten_en', label: 'Tên Tiếng Anh', sqlType: 'varchar(300)', type: 'textarea', longText: true, rows: 10, minWidth: 280 },
        { key: 'chu_viet_tv', label: 'Chữ tiếng Việt luyện viết', sqlType: 'varchar(300)', type: 'textarea', longText: true, rows: 10, minWidth: 300 },
        { key: 'do_tin_cay', label: 'Độ tin cậy (%)', sqlType: 'decimal(5,2)', type: 'number' },
        { key: 'am_thanh_tv', label: 'Audio Tiếng Việt', sqlType: 'varchar(500)', type: 'audio' },
        { key: 'am_thanh_en', label: 'Audio Tiếng Anh', sqlType: 'varchar(500)', type: 'audio' },
        { key: 'hinh_anh_minh_hoa', label: 'Hình minh họa chuẩn', sqlType: 'varchar(500)', type: 'image' },
        {
          key: 'trang_thai',
          label: 'Trạng thái',
          sqlType: 'enum',
          type: 'enum',
          defaultValue: 'cho_xu_ly',
          enumOptions: [
            { value: 'cho_xu_ly', label: 'Chờ xử lý' },
            { value: 'dang_xu_ly', label: 'Đang xử lý' },
            { value: 'hoan_thanh', label: 'Hoàn thành' },
            { value: 'loi', label: 'Lỗi' },
          ],
        },
        { key: 'ngay_tao', label: 'Ngày tạo', sqlType: 'datetime', type: 'datetime', readOnly: true },
      ]}
    />
  )
}

