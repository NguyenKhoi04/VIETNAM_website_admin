import SqlTableManager from '../../components/SqlTableManager'

const BAI_DOC_FK = {
  table: 'bai_doc',
  valueKey: 'id',
  labelBuilder: (r: Record<string, any>) => `[Lớp ${r.lop_id}] ${r.ten_bai}`,
}

const VUNG_MIEN_FK = {
  table: 'tu_vung_vung_mien',
  valueKey: 'id',
  labelBuilder: (r: Record<string, any>) => `${r.tu_mien_bac} / ${r.tu_mien_trung} / ${r.tu_mien_nam}`,
}

export default function TuKhoPage() {
  return (
    <SqlTableManager
      tableName="tu_kho"
      title="Quản lý Từ khó trong Bài đọc"
      icon="📌"
      description="Giải nghĩa từ khó, liên kết phương ngữ vùng miền và âm thanh phát âm mẫu (Bảng tu_kho)"
      primaryKey="id"
      filters={[
        { key: 'bai_doc_id', label: 'Bài đọc', fk: BAI_DOC_FK },
      ]}
      columns={[
        { key: 'bai_doc_id', label: 'Thuộc Bài đọc', sqlType: 'int', type: 'fk', required: true, fk: BAI_DOC_FK },
        { key: 'tu', label: 'Từ khó', sqlType: 'varchar(200)', type: 'text', required: true },
        { key: 'giai_thich', label: 'Giải thích nghĩa của từ', sqlType: 'text', type: 'textarea', longText: true, rows: 12, minWidth: 420, required: true },
        { key: 'vung_mien_id', label: 'Từ vựng vùng miền', sqlType: 'int', type: 'fk', fk: VUNG_MIEN_FK },
        { key: 'ma_key', label: 'Mã Key (AUDIO_MAP)', sqlType: 'varchar(100)', type: 'text' },
        { key: 'am_thanh', label: 'File âm thanh từ khó', sqlType: 'varchar(500)', type: 'audio' },
        { key: 'thu_tu', label: 'Thứ tự', sqlType: 'tinyint', type: 'number', defaultValue: 1 },
      ]}
    />
  )
}

