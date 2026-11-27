import SqlTableManager from '../../components/SqlTableManager'

const BAI_HOC_NN_FK = {
  table: 'bai_hoc_nn',
  valueKey: 'id',
  labelBuilder: (r: Record<string, any>) => `[${r.ma_bai}] ${r.ten_bai_vn}`,
}

const VUNG_MIEN_FK = {
  table: 'tu_vung_vung_mien',
  valueKey: 'id',
  labelBuilder: (r: Record<string, any>) => `${r.tu_mien_bac} / ${r.tu_mien_trung} / ${r.tu_mien_nam}`,
}

export default function TuVungSqlPage() {
  return (
    <SqlTableManager
      tableName="tu_vung"
      title="Bảng Từ vựng SQL (tu_vung)"
      icon="📖"
      description="Quản lý trực tiếp đầy đủ các trường SQL của bảng tu_vung (liên kết bài học, từ loại, nghĩa tiếng Anh, câu ví dụ, vùng miền)"
      primaryKey="id"
      filters={[
        { key: 'bai_hoc_id', label: 'Bài học / Chủ đề', fk: BAI_HOC_NN_FK },
        {
          key: 'loai_tu',
          label: 'Từ loại',
          options: [
            { value: 'N', label: 'Danh từ (N)' },
            { value: 'V', label: 'Động từ (V)' },
            { value: 'ADJ', label: 'Tính từ (ADJ)' },
            { value: 'ADV', label: 'Phó từ / Trạng từ (ADV)' },
          ],
        },
      ]}
      columns={[
        { key: 'bai_hoc_id', label: 'Bài học / Chủ đề', sqlType: 'int', type: 'fk', required: true, fk: BAI_HOC_NN_FK },
        { key: 'tu_tv', label: 'Từ tiếng Việt', sqlType: 'varchar(200)', type: 'text', required: true },
        {
          key: 'loai_tu',
          label: 'Từ loại',
          sqlType: 'enum',
          type: 'enum',
          required: true,
          defaultValue: 'N',
          enumOptions: [
            { value: 'N', label: 'N – Danh từ' },
            { value: 'V', label: 'V – Động từ' },
            { value: 'ADJ', label: 'ADJ – Tính từ' },
            { value: 'ADV', label: 'ADV – Phó từ' },
          ],
        },
        { key: 'nghia_en', label: 'Nghĩa tiếng Anh', sqlType: 'varchar(300)', type: 'textarea', longText: true, rows: 10, minWidth: 320, required: true },
        { key: 'vi_du', label: 'Câu ví dụ sử dụng từ', sqlType: 'text', type: 'textarea', longText: true, rows: 10, minWidth: 380 },
        { key: 'vung_mien_id', label: 'Từ vựng vùng miền', sqlType: 'int', type: 'fk', fk: VUNG_MIEN_FK },
        { key: 'am_thanh', label: 'File âm thanh', sqlType: 'varchar(500)', type: 'audio' },
        { key: 'hinh_anh', label: 'Hình ảnh minh họa', sqlType: 'varchar(500)', type: 'image' },
        { key: 'thu_tu', label: 'Thứ tự', sqlType: 'tinyint', type: 'number', defaultValue: 1 },
      ]}
    />
  )
}

