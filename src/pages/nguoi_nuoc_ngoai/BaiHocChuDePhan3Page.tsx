import SqlTableManager from '../../components/SqlTableManager'

const BAI_HOC_CHU_DE_FK = {
  table: 'bai_hoc_nn',
  valueKey: 'id',
  filterRow: (r: Record<string, any>) => r.loai_phan === 'chu_de',
  labelBuilder: (r: Record<string, any>) => `[${r.ma_bai}] ${r.ten_bai_vn}`,
}

const KY_NANG_NN_FK = {
  table: 'ky_nang_nn',
  valueKey: 'id',
  labelBuilder: (r: Record<string, any>) => `${r.ky_hieu}. ${r.ten_ky_nang_vn} (${r.ten_ky_nang_en})`,
}

export default function BaiHocChuDePhan3Page() {
  return (
    <SqlTableManager
      tableName="baihoc_chude_phan3"
      title="Nội dung Kỹ năng Phần 3 – Bài học theo Chủ đề"
      icon="🌏"
      description="Quản lý chi tiết nội dung chính, cấu trúc câu, đối thoại và bài tập kiểm tra của từng chủ đề Phần 3 (Bảng baihoc_chude_phan3)"
      primaryKey="id"
      fixedValues={{ loai_phan: 'chu_de' }}
      filters={[
        { key: 'bai_hoc_id', label: 'Chủ đề Phần 3', fk: BAI_HOC_CHU_DE_FK },
        { key: 'ky_nang_id', label: 'Kỹ năng / Tiểu mục', fk: KY_NANG_NN_FK },
        {
          key: 'trang_thai',
          label: 'Trạng thái',
          options: [
            { value: 1, label: 'Mở' },
            { value: 0, label: 'Đóng' },
          ],
        },
      ]}
      columns={[
        { key: 'bai_hoc_id', label: 'Chủ đề Phần 3 (chu_de)', sqlType: 'int', type: 'fk', required: true, fk: BAI_HOC_CHU_DE_FK },
        { key: 'ky_nang_id', label: 'Kỹ năng (ky_nang_nn)', sqlType: 'int', type: 'fk', required: true, fk: KY_NANG_NN_FK },
        { key: 'loai_phan', label: 'Loại phần', sqlType: 'enum', type: 'text', readOnly: true, defaultValue: 'chu_de' },
        { key: 'tieu_de_vn', label: 'Tiêu đề Tiếng Việt', sqlType: 'varchar(255)', type: 'textarea', longText: true, rows: 10, minWidth: 300 },
        { key: 'tieu_de_en', label: 'Tiêu đề Tiếng Anh', sqlType: 'varchar(255)', type: 'textarea', longText: true, rows: 10, minWidth: 300 },
        { key: 'noi_dung_chinh', label: 'Nội dung chính (JSON)', sqlType: 'json', type: 'json', longText: true, longBoxVariant: 'json', rows: 14, minWidth: 450 },
        { key: 'noi_dung_phu', label: 'Nội dung phụ / Mẹo & Quy tắc (JSON)', sqlType: 'json', type: 'json', longText: true, longBoxVariant: 'json', rows: 14, minWidth: 450 },
        { key: 'bai_kiem_tra', label: 'Bài kiểm tra nhanh / Quick Quiz (JSON)', sqlType: 'json', type: 'json', longText: true, longBoxVariant: 'answer', rows: 12, minWidth: 420 },
        { key: 'am_thanh_mau', label: 'Âm thanh mẫu', sqlType: 'varchar(500)', type: 'audio' },
        { key: 'thu_tu', label: 'Thứ tự', sqlType: 'tinyint', type: 'number', defaultValue: 1 },
        { key: 'trang_thai', label: 'Trạng thái', sqlType: 'tinyint(1)', type: 'boolean', defaultValue: 1 },
      ]}
    />
  )
}

