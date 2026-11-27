import SqlTableManager from '../../components/SqlTableManager'

const BAI_HOC_NN_FK = {
  table: 'bai_hoc_nn',
  valueKey: 'id',
  labelBuilder: (r: Record<string, any>) => `[${r.ma_bai}] ${r.ten_bai_vn}`,
}

const KY_NANG_FK = {
  table: 'ky_nang',
  valueKey: 'id_ky_nang',
  labelBuilder: (r: Record<string, any>) => `${r.ten_ky_nang} (${r.ma_ky_nang})`,
}

export default function BaiTapKyNangPage() {
  return (
    <SqlTableManager
      tableName="bai_tap_ky_nang"
      title="Bài tập Luyện Kỹ năng (Nghe – Nói – Đọc – Viết)"
      icon="🎧"
      description="Quản lý câu/từ luyện tập theo từng kỹ năng Nghe, Nói, Đọc, Viết cho người nước ngoài (Bảng bai_tap_ky_nang)"
      primaryKey="id"
      filters={[
        { key: 'bai_hoc_id', label: 'Bài học / Chủ đề', fk: BAI_HOC_NN_FK },
        { key: 'ky_nang_id', label: 'Kỹ năng', fk: KY_NANG_FK },
      ]}
      columns={[
        { key: 'bai_hoc_id', label: 'Bài học / Chủ đề', sqlType: 'int', type: 'fk', required: true, fk: BAI_HOC_NN_FK },
        { key: 'ky_nang_id', label: 'Kỹ năng', sqlType: 'int', type: 'fk', required: true, fk: KY_NANG_FK },
        { key: 'tu_tv', label: 'Từ / Câu tiếng Việt cần luyện', sqlType: 'varchar(300)', type: 'textarea', longText: true, rows: 10, minWidth: 380, required: true },
        { key: 'goi_y', label: 'Gợi ý (Hint tiếng Anh / Nghĩa)', sqlType: 'varchar(300)', type: 'textarea', longText: true, rows: 10, minWidth: 360 },
        { key: 'am_thanh', label: 'File âm thanh', sqlType: 'varchar(500)', type: 'audio' },
        { key: 'hinh_anh', label: 'Hình minh họa', sqlType: 'varchar(500)', type: 'image' },
        { key: 'thu_tu', label: 'Thứ tự', sqlType: 'tinyint', type: 'number', defaultValue: 1 },
      ]}
    />
  )
}

