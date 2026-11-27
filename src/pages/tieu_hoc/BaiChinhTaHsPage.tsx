import SqlTableManager from '../../components/SqlTableManager'

const LOP_FK = {
  table: 'lop_hoc',
  valueKey: 'id',
  labelBuilder: (r: Record<string, any>) => r.ten_lop || `Lớp ${r.id}`,
}

export default function BaiChinhTaHsPage() {
  return (
    <SqlTableManager
      tableName="bai_chinh_ta_hs"
      title="Danh mục Bài Luyện Chính tả Tiểu học"
      icon="📜"
      description="Quản lý đề bài chính tả nghe – viết, đoạn văn chuẩn chấm điểm OCR và hướng dẫn cho học sinh Lớp 1, 2, 3 (Bảng bai_chinh_ta_hs)"
      primaryKey="id"
      filters={[
        { key: 'lop_id', label: 'Khối lớp', fk: LOP_FK },
      ]}
      columns={[
        { key: 'lop_id', label: 'Lớp học', sqlType: 'tinyint', type: 'fk', required: true, fk: LOP_FK },
        { key: 'tuan_so', label: 'Tuần số', sqlType: 'tinyint', type: 'number', defaultValue: 1 },
        { key: 'tieu_de', label: 'Tiêu đề bài chính tả', sqlType: 'varchar(255)', type: 'textarea', longText: true, rows: 10, minWidth: 320, required: true },
        { key: 'de_bai_goc', label: 'Đề bài gốc (Đoạn văn chuẩn chấm điểm)', sqlType: 'text', type: 'textarea', longText: true, longBoxVariant: 'answer', rows: 12, minWidth: 420, required: true },
        { key: 'huong_dan', label: 'Hướng dẫn làm bài', sqlType: 'text', type: 'textarea', longText: true, rows: 10, minWidth: 380 },
        { key: 'file_audio_mau', label: 'Audio đọc mẫu đề bài', sqlType: 'varchar(500)', type: 'audio' },
        { key: 'thu_tu', label: 'Thứ tự', sqlType: 'tinyint', type: 'number', defaultValue: 1 },
      ]}
    />
  )
}

