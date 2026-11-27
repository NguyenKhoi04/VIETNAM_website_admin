import SqlTableManager from '../../components/SqlTableManager'

const BAI_DOC_FK = {
  table: 'bai_doc',
  valueKey: 'id',
  labelBuilder: (r: Record<string, any>) => `[Lớp ${r.lop_id}] ${r.ten_bai}`,
}

export default function DoanVanPage() {
  return (
    <SqlTableManager
      tableName="doan_van"
      title="Quản lý Đoạn văn trong Bài đọc"
      icon="🗒️"
      description="Quản lý chi tiết từng đoạn văn của bài tập đọc tiểu học Lớp 1, 2, 3 (Bảng doan_van)"
      primaryKey="id"
      filters={[
        { key: 'bai_doc_id', label: 'Bài đọc', fk: BAI_DOC_FK },
      ]}
      columns={[
        { key: 'bai_doc_id', label: 'Thuộc Bài đọc', sqlType: 'int', type: 'fk', required: true, fk: BAI_DOC_FK },
        { key: 'so_doan', label: 'Số thứ tự đoạn', sqlType: 'tinyint', type: 'number', required: true, defaultValue: 1 },
        { key: 'noi_dung', label: 'Nội dung đoạn văn', sqlType: 'text', type: 'textarea', longText: true, rows: 12, minWidth: 460, required: true },
        { key: 'ghi_chu', label: 'Ghi chú hiển thị UI', sqlType: 'varchar(300)', type: 'textarea', longText: true, rows: 10, minWidth: 280 },
      ]}
    />
  )
}

