import SqlTableManager from '../../components/SqlTableManager'

const CHU_AM_FK = {
  table: 'chu_am_van',
  valueKey: 'id',
  labelBuilder: (r: Record<string, any>) => `${r.noi_dung} (Bài #${r.bai_hoc_id})`,
}

export default function AmThanhChuAmPage() {
  return (
    <SqlTableManager
      tableName="am_thanh_chu_am"
      title="Âm thanh Chữ / Âm / Vần (Lớp 1 Phần 1)"
      icon="🔉"
      description="Quản lý file âm thanh đọc chính, đánh vần và câu luyện tập cho từng chữ/âm/vần Lớp 1 (Bảng am_thanh_chu_am)"
      primaryKey="id"
      filters={[
        { key: 'chu_am_id', label: 'Chữ / Âm / Vần', fk: CHU_AM_FK },
        {
          key: 'loai_am',
          label: 'Loại âm thanh',
          options: [
            { value: 'doc_chinh', label: 'Đọc chính' },
            { value: 'danh_van', label: 'Đánh vần' },
            { value: 'cau_luyen_tap', label: 'Câu luyện tập' },
          ],
        },
      ]}
      columns={[
        { key: 'chu_am_id', label: 'Chữ / Âm / Vần', sqlType: 'int', type: 'fk', required: true, fk: CHU_AM_FK },
        {
          key: 'loai_am',
          label: 'Loại âm',
          sqlType: 'enum',
          type: 'enum',
          required: true,
          defaultValue: 'doc_chinh',
          enumOptions: [
            { value: 'doc_chinh', label: 'Đọc chính' },
            { value: 'danh_van', label: 'Đánh vần' },
            { value: 'cau_luyen_tap', label: 'Câu luyện tập' },
          ],
        },
        { key: 'ma_key', label: 'Mã Key (AUDIO_MAP)', sqlType: 'varchar(100)', type: 'text', required: true },
        { key: 'duong_dan', label: 'Đường dẫn file âm thanh', sqlType: 'varchar(500)', type: 'audio', required: true },
        { key: 'thu_tu', label: 'Thứ tự', sqlType: 'tinyint', type: 'number', defaultValue: 1 },
      ]}
    />
  )
}

