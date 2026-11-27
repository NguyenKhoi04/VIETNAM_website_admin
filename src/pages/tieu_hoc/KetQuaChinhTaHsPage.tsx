import SqlTableManager from '../../components/SqlTableManager'

const USER_FK = {
  table: 'nguoi_dung',
  valueKey: 'id_nguoi_dung',
  labelBuilder: (r: Record<string, any>) => `${r.ten_dangnhap} – ${r.ho_ten}`,
}

const BAI_CHINH_TA_FK = {
  table: 'bai_chinh_ta_hs',
  valueKey: 'id',
  labelBuilder: (r: Record<string, any>) => `[Lớp ${r.lop_id}] ${r.tieu_de}`,
}

const LOP_FK = {
  table: 'lop_hoc',
  valueKey: 'id',
  labelBuilder: (r: Record<string, any>) => r.ten_lop || `Lớp ${r.id}`,
}

export default function KetQuaChinhTaHsPage() {
  return (
    <SqlTableManager
      tableName="ket_qua_chinh_ta_hs"
      title="Kết quả Chấm Chính tả Học sinh (Camera / AI OCR)"
      icon="🏅"
      description="Theo dõi bài nộp chụp vở chính tả của học sinh, văn bản AI OCR đọc được, ảnh khoanh lỗi sai và điểm số (Bảng ket_qua_chinh_ta_hs)"
      primaryKey="id"
      filters={[
        { key: 'lop_id', label: 'Khối lớp', fk: LOP_FK },
        { key: 'bai_chinh_ta_id', label: 'Bài chính tả', fk: BAI_CHINH_TA_FK },
      ]}
      columns={[
        { key: 'nguoi_dung_id', label: 'Học sinh', sqlType: 'int', type: 'fk', required: true, fk: USER_FK },
        { key: 'bai_chinh_ta_id', label: 'Bài chính tả', sqlType: 'int', type: 'fk', required: true, fk: BAI_CHINH_TA_FK },
        { key: 'lop_id', label: 'Lớp', sqlType: 'tinyint', type: 'fk', required: true, fk: LOP_FK },
        { key: 'van_ban_ocr', label: 'Văn bản AI đọc từ vở chụp (OCR)', sqlType: 'text', type: 'textarea', longText: true, rows: 12, minWidth: 380 },
        { key: 'chi_tiet_loi', label: 'Chi tiết lỗi sai (JSON)', sqlType: 'json', type: 'json', longText: true, longBoxVariant: 'json', rows: 12, minWidth: 420 },
        { key: 'duong_dan_anh_goc', label: 'Ảnh chụp bài làm gốc', sqlType: 'varchar(500)', type: 'image' },
        { key: 'duong_dan_anh_khoanh_loi', label: 'Ảnh AI khoanh lỗi sai', sqlType: 'varchar(500)', type: 'image' },
        { key: 'tong_tu_sai', label: 'Tổng từ sai', sqlType: 'int', type: 'number', defaultValue: 0 },
        { key: 'diem_so', label: 'Điểm số (Thang 10)', sqlType: 'decimal(5,2)', type: 'number', defaultValue: 10 },
        { key: 'ngay_nop', label: 'Ngày nộp', sqlType: 'datetime', type: 'datetime', readOnly: true },
      ]}
    />
  )
}

