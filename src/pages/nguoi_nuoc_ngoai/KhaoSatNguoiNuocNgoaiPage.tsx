import SqlTableManager from '../../components/SqlTableManager'

const USER_FK = {
  table: 'nguoi_dung',
  valueKey: 'id_nguoi_dung',
  labelBuilder: (r: Record<string, any>) => `${r.ten_dangnhap} – ${r.ho_ten}`,
}

export default function KhaoSatNguoiNuocNgoaiPage() {
  return (
    <SqlTableManager
      tableName="khao_sat_nguoi_nuoc_ngoai"
      title="Khảo sát Học viên Người nước ngoài"
      icon="📋"
      description="Dữ liệu khảo sát đầu vào về độ tuổi, ngôn ngữ mẹ đẻ, trình độ tiếng Việt, lý do & mục tiêu học tập (Bảng khao_sat_nguoi_nuoc_ngoai)"
      primaryKey="id"
      filters={[
        {
          key: 'trinh_do_tv',
          label: 'Trình độ Tiếng Việt',
          options: [
            { value: 'beginner', label: 'Beginner (Mới bắt đầu)' },
            { value: 'elementary', label: 'Elementary (Sơ cấp)' },
            { value: 'intermediate', label: 'Intermediate (Trung cấp)' },
            { value: 'advanced', label: 'Advanced (Cao cấp)' },
            { value: 'native', label: 'Native (Bản ngữ)' },
          ],
        },
      ]}
      columns={[
        { key: 'nguoi_dung_id', label: 'Học viên', sqlType: 'int', type: 'fk', required: true, fk: USER_FK },
        {
          key: 'do_tuoi',
          label: 'Độ tuổi',
          sqlType: 'enum',
          type: 'enum',
          enumOptions: [
            { value: 'under_18', label: 'Dưới 18 tuổi' },
            { value: '18_25', label: '18 – 25 tuổi' },
            { value: '26_35', label: '26 – 35 tuổi' },
            { value: '36_50', label: '36 – 50 tuổi' },
            { value: 'over_50', label: 'Trên 50 tuổi' },
          ],
        },
        {
          key: 'trinh_do_tv',
          label: 'Trình độ Tiếng Việt',
          sqlType: 'enum',
          type: 'enum',
          enumOptions: [
            { value: 'beginner', label: 'Beginner' },
            { value: 'elementary', label: 'Elementary' },
            { value: 'intermediate', label: 'Intermediate' },
            { value: 'advanced', label: 'Advanced' },
            { value: 'native', label: 'Native' },
          ],
        },
        { key: 'ngon_ngu_me', label: 'Ngôn ngữ mẹ đẻ', sqlType: 'varchar(100)', type: 'text' },
        { key: 'thoi_gian_luyen', label: 'Thời gian luyện / ngày (phút)', sqlType: 'int', type: 'number' },
        { key: 'ngon_ngu_khac', label: 'Ngôn ngữ khác biết (JSON array)', sqlType: 'varchar(300)', type: 'textarea', longText: true, rows: 10, minWidth: 320 },
        { key: 'ly_do_hoc', label: 'Lý do học Tiếng Việt', sqlType: 'text', type: 'textarea', longText: true, rows: 10, minWidth: 360 },
        { key: 'muc_tieu', label: 'Mục tiêu muốn đạt được', sqlType: 'text', type: 'textarea', longText: true, rows: 10, minWidth: 360 },
        { key: 'phong_cach_hoc', label: 'Phong cách học tập', sqlType: 'varchar(200)', type: 'textarea', longText: true, rows: 10, minWidth: 320 },
        { key: 'ngay_khao_sat', label: 'Ngày khảo sát', sqlType: 'datetime', type: 'datetime', readOnly: true },
      ]}
    />
  )
}

