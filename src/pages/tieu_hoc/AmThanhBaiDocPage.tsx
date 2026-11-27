import SqlTableManager from '../../components/SqlTableManager'

const BAI_DOC_FK = {
  table: 'bai_doc',
  valueKey: 'id',
  labelBuilder: (r: Record<string, any>) => `[Lớp ${r.lop_id}] ${r.ten_bai}`,
}

const DOAN_VAN_FK = {
  table: 'doan_van',
  valueKey: 'id',
  labelBuilder: (r: Record<string, any>) => `Bài #${r.bai_doc_id} – Đoạn ${r.so_doan}: ${(r.noi_dung || '').slice(0, 40)}...`,
}

export default function AmThanhBaiDocPage() {
  return (
    <SqlTableManager
      tableName="am_thanh_bai_doc"
      title="Âm thanh Bài đọc & Đoạn văn"
      icon="🔈"
      description="Quản lý file âm thanh đọc mẫu toàn bài và từng đoạn văn (Bảng am_thanh_bai_doc)"
      primaryKey="id"
      filters={[
        { key: 'bai_doc_id', label: 'Bài đọc', fk: BAI_DOC_FK },
        {
          key: 'loai',
          label: 'Loại âm thanh',
          options: [
            { value: 'toan_bai', label: 'Toàn bài' },
            { value: 'doan', label: 'Từng đoạn' },
          ],
        },
      ]}
      columns={[
        { key: 'bai_doc_id', label: 'Bài đọc', sqlType: 'int', type: 'fk', required: true, fk: BAI_DOC_FK },
        { key: 'doan_id', label: 'Đoạn văn (NULL nếu toàn bài)', sqlType: 'int', type: 'fk', fk: DOAN_VAN_FK },
        {
          key: 'loai',
          label: 'Loại',
          sqlType: 'enum',
          type: 'enum',
          required: true,
          defaultValue: 'toan_bai',
          enumOptions: [
            { value: 'toan_bai', label: 'Toàn bài' },
            { value: 'doan', label: 'Đoạn văn' },
          ],
        },
        { key: 'ma_key', label: 'Mã Key (AUDIO_MAP)', sqlType: 'varchar(100)', type: 'text', required: true },
        { key: 'duong_dan', label: 'File âm thanh', sqlType: 'varchar(500)', type: 'audio' },
      ]}
    />
  )
}

