import SqlTableManager from '../../components/SqlTableManager'

const USER_FK = {
  table: 'nguoi_dung',
  valueKey: 'id_nguoi_dung',
  labelBuilder: (r: Record<string, any>) => `${r.ten_dangnhap} – ${r.ho_ten}`,
}

export default function YeuCauOcrPage() {
  return (
    <SqlTableManager
      tableName="yeu_cau_ocr"
      title="Quản lý Yêu cầu OCR Nhận diện chữ"
      icon="🔍"
      description="Theo dõi các yêu cầu trích xuất văn bản chữ viết từ hình ảnh OCR và phát âm TTS (Bảng yeu_cau_ocr)"
      primaryKey="id"
      filters={[
        {
          key: 'loai_doi_tuong',
          label: 'Đối tượng',
          options: [
            { value: 'hoc_sinh', label: 'Học sinh' },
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
          label: 'Đối tượng',
          sqlType: 'enum',
          type: 'enum',
          defaultValue: 'hoc_sinh',
          enumOptions: [
            { value: 'hoc_sinh', label: 'Học sinh' },
            { value: 'nguoi_nuoc_ngoai', label: 'Người nước ngoài' },
          ],
        },
        { key: 'duong_dan_anh', label: 'Ảnh gốc tải lên', sqlType: 'varchar(500)', type: 'image', required: true },
        { key: 'ten_file_goc', label: 'Tên file gốc', sqlType: 'varchar(300)', type: 'textarea', longText: true, rows: 10, minWidth: 260 },
        { key: 'van_ban_nhan', label: 'Văn bản OCR nhận diện được', sqlType: 'text', type: 'textarea', longText: true, rows: 12, minWidth: 420 },
        { key: 'do_chinh_xac', label: 'Độ chính xác (%)', sqlType: 'decimal(5,2)', type: 'number' },
        { key: 'ngon_ngu_nhan', label: 'Ngôn ngữ', sqlType: 'varchar(20)', type: 'text', defaultValue: 'vi' },
        { key: 'kich_thuoc_anh', label: 'Kích thước ảnh (bytes)', sqlType: 'int', type: 'number' },
        { key: 'am_thanh_tts', label: 'File âm thanh TTS', sqlType: 'varchar(500)', type: 'audio' },
        {
          key: 'trang_thai',
          label: 'Trạng thái xử lý',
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
        { key: 'thong_bao_loi', label: 'Thông báo lỗi (nếu có)', sqlType: 'text', type: 'textarea', longText: true, rows: 10, minWidth: 340 },
        { key: 'ngay_tao', label: 'Ngày tạo', sqlType: 'datetime', type: 'datetime', readOnly: true },
        { key: 'ngay_hoan_thanh', label: 'Ngày hoàn thành', sqlType: 'datetime', type: 'text', placeholder: 'YYYY-MM-DD HH:MM:SS' },
      ]}
    />
  )
}

