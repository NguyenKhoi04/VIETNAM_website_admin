import SqlTableManager from '../../components/SqlTableManager'

const BAI_DOC_FK = {
  table: 'bai_doc',
  valueKey: 'id',
  labelBuilder: (r: Record<string, any>) => `[Lớp ${r.lop_id}] ${r.ten_bai}`,
}

export default function CauHoiBaiDocPage() {
  return (
    <SqlTableManager
      tableName="cau_hoi_bai_doc"
      title="Câu hỏi & Đáp án Tìm hiểu Bài đọc"
      icon="❓"
      description="Quản lý câu hỏi đọc hiểu và đáp án gợi ý cho từng bài đọc tiểu học (Bảng cau_hoi_bai_doc)"
      primaryKey="id"
      filters={[
        { key: 'bai_doc_id', label: 'Bài đọc', fk: BAI_DOC_FK },
      ]}
      columns={[
        { key: 'bai_doc_id', label: 'Thuộc Bài đọc', sqlType: 'int', type: 'fk', required: true, fk: BAI_DOC_FK },
        { key: 'so_cau', label: 'Câu số', sqlType: 'tinyint', type: 'number', required: true, defaultValue: 1 },
        { key: 'noi_dung_cau', label: 'Nội dung câu hỏi', sqlType: 'text', type: 'textarea', longText: true, rows: 12, minWidth: 380, required: true },
        { key: 'dap_an', label: 'Đáp án gợi ý chuẩn', sqlType: 'text', type: 'textarea', longText: true, longBoxVariant: 'answer', rows: 12, minWidth: 380, required: true },
        { key: 'ma_key_cau', label: 'Key Audio Câu hỏi', sqlType: 'varchar(100)', type: 'text' },
        { key: 'ma_key_dap', label: 'Key Audio Đáp án', sqlType: 'varchar(100)', type: 'text' },
        { key: 'am_thanh_cau', label: 'Audio Câu hỏi', sqlType: 'varchar(500)', type: 'audio' },
        { key: 'am_thanh_dap', label: 'Audio Đáp án', sqlType: 'varchar(500)', type: 'audio' },
      ]}
    />
  )
}

