import SqlTableManager from '../../components/SqlTableManager'

const USER_FK = {
  table: 'nguoi_dung',
  valueKey: 'id_nguoi_dung',
  labelBuilder: (r: Record<string, any>) => `${r.ten_dangnhap} – ${r.ho_ten}`,
}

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

export default function TienTrinhNguoiNuocNgoaiPage() {
  return (
    <SqlTableManager
      tableName="tien_trinh_nguoi_nuoc_ngoai"
      title="Tiến trình Học Người nước ngoài (Duolingo Roadmap)"
      icon="🚀"
      description="Theo dõi trạng thái học tập, điểm số và số lần luyện tập của người nước ngoài trên lộ trình bài học (Bảng tien_trinh_nguoi_nuoc_ngoai)"
      primaryKey="id"
      filters={[
        { key: 'bai_hoc_id', label: 'Bài học / Chủ đề', fk: BAI_HOC_NN_FK },
        {
          key: 'trang_thai',
          label: 'Trạng thái',
          options: [
            { value: 'chua_bat_dau', label: 'Chưa bắt đầu' },
            { value: 'dang_hoc', label: 'Đang học' },
            { value: 'hoan_thanh', label: 'Hoàn thành' },
          ],
        },
      ]}
      columns={[
        { key: 'nguoi_dung_id', label: 'Học viên', sqlType: 'int', type: 'fk', required: true, fk: USER_FK },
        { key: 'bai_hoc_id', label: 'Bài học / Chủ đề', sqlType: 'int', type: 'fk', required: true, fk: BAI_HOC_NN_FK },
        { key: 'ky_nang_id', label: 'Kỹ năng', sqlType: 'int', type: 'fk', fk: KY_NANG_FK },
        {
          key: 'trang_thai',
          label: 'Trạng thái học',
          sqlType: 'enum',
          type: 'enum',
          defaultValue: 'chua_bat_dau',
          enumOptions: [
            { value: 'chua_bat_dau', label: 'Chưa bắt đầu' },
            { value: 'dang_hoc', label: 'Đang học' },
            { value: 'hoan_thanh', label: 'Hoàn thành' },
          ],
        },
        { key: 'diem_so', label: 'Điểm số (0-100)', sqlType: 'tinyint', type: 'number' },
        { key: 'so_lan_luyen', label: 'Số lần luyện', sqlType: 'smallint', type: 'number', defaultValue: 0 },
        { key: 'ngay_bat_dau', label: 'Ngày bắt đầu', sqlType: 'datetime', type: 'text', placeholder: 'YYYY-MM-DD HH:MM:SS' },
        { key: 'ngay_hoan_thanh', label: 'Ngày hoàn thành', sqlType: 'datetime', type: 'text', placeholder: 'YYYY-MM-DD HH:MM:SS' },
      ]}
    />
  )
}

