import SqlTableManager from '../../components/SqlTableManager'

const BAI_HOC_NN_FK = {
  table: 'bai_hoc_nn',
  valueKey: 'id',
  labelBuilder: (r: Record<string, any>) => `[${r.ma_bai}] ${r.ten_bai_vn} (${r.loai_phan})`,
}

export default function CauHoiNnSqlPage() {
  return (
    <SqlTableManager
      tableName="cau_hoi_nn"
      title="Ngân hàng Câu hỏi Người nước ngoài"
      icon="📝"
      description="Kết nối trực tiếp bảng cau_hoi_nn trong MySQL đầy đủ các cột: Đề bài (de_bai), Phương án (du_lieu_phuong_an), Đáp án chuẩn (dap_an_chuan), Âm thanh (am_thanh), Hình ảnh (hinh_anh) và Chú thích (chu_thich)."
      primaryKey="id"
      defaultPageSize={10}
      filters={[
        { key: 'bai_hoc_id', label: 'Bài học / Chủ đề', fk: BAI_HOC_NN_FK },
        {
          key: 'dang_bai',
          label: 'Dạng bài tập',
          options: [
            { value: 'trac_nghiem', label: 'Trắc nghiệm (trac_nghiem)' },
            { value: 'dien_tu', label: 'Điền từ (dien_tu)' },
            { value: 'ngu_phap', label: 'Ngữ pháp (ngu_phap)' },
            { value: 'hoi_thoai', label: 'Hội thoại (hoi_thoai)' },
            { value: 'nghe_dien_tu', label: 'Nghe & Điền từ (nghe_dien_tu)' },
          ],
        },
        {
          key: 'hien_thi',
          label: 'Trạng thái',
          options: [
            { value: 1, label: 'Mở' },
            { value: 0, label: 'Đóng' },
          ],
        },
      ]}
      columns={[
        {
          key: 'bai_hoc_id',
          label: 'Thuộc Bài học',
          sqlType: 'int',
          type: 'fk',
          required: true,
          fk: BAI_HOC_NN_FK,
        },
        {
          key: 'dang_bai',
          label: 'Dạng bài',
          sqlType: 'enum',
          type: 'enum',
          required: true,
          defaultValue: 'trac_nghiem',
          enumOptions: [
            { value: 'trac_nghiem', label: 'Trắc nghiệm' },
            { value: 'dien_tu', label: 'Điền từ' },
            { value: 'ngu_phap', label: 'Ngữ pháp' },
            { value: 'hoi_thoai', label: 'Hội thoại' },
            { value: 'nghe_dien_tu', label: 'Nghe & Điền từ' },
          ],
        },
        {
          key: 'phan_loai_phu',
          label: 'Phân loại phụ',
          sqlType: 'varchar(100)',
          type: 'text',
          placeholder: 'vd: Từ vựng, Ngữ pháp, Kéo thả từ...',
        },
        {
          key: 'de_bai',
          label: 'Đề bài',
          sqlType: 'text',
          type: 'textarea',
          longText: true,
          required: true,
          placeholder: 'Nhập nội dung đề bài câu hỏi...',
        },
        {
          key: 'du_lieu_phuong_an',
          label: 'Ngữ liệu phương án',
          sqlType: 'json',
          type: 'json',
          longText: true,
          longBoxVariant: 'json',
          required: true,
          defaultValue: { A: '', B: '', C: '', D: '' },
          placeholder: '{\n  "A": "Phương án A",\n  "B": "Phương án B",\n  "C": "Phương án C",\n  "D": "Phương án D"\n}',
        },
        {
          key: 'dap_an_chuan',
          label: 'Đáp án chuẩn',
          sqlType: 'varchar(50)',
          type: 'text',
          required: true,
          placeholder: 'Nhập đáp án chuẩn (vd: A, hoặc câu/từ đáp án đúng)...',
        },
        {
          key: 'am_thanh',
          label: 'Âm thanh',
          sqlType: 'varchar(500)',
          type: 'audio',
          placeholder: '/uploads/... hoặc https://... (file âm thanh mp3/wav)',
        },
        {
          key: 'hinh_anh',
          label: 'Hình ảnh',
          sqlType: 'varchar(500)',
          type: 'image',
          placeholder: '/uploads/... hoặc https://... (hình ảnh minh họa)',
        },
        {
          key: 'chu_thich',
          label: 'Chú thích',
          sqlType: 'varchar(255)',
          type: 'textarea',
          longText: true,
          placeholder: 'Giải thích đáp án hoặc gợi ý cho người học...',
        },
        {
          key: 'hien_thi',
          label: 'Hiển thị',
          sqlType: 'tinyint(1)',
          type: 'boolean',
          defaultValue: 1,
        },
        {
          key: 'thu_tu',
          label: 'Thứ tự',
          sqlType: 'smallint',
          type: 'number',
          defaultValue: 1,
        },
        {
          key: 'created_at',
          label: 'Ngày tạo',
          sqlType: 'datetime',
          type: 'datetime',
          readOnly: true,
        },
      ]}
    />
  )
}

