import SqlTableManager from '../../components/SqlTableManager'

const USER_FK = {
  table: 'nguoi_dung',
  valueKey: 'id_nguoi_dung',
  labelBuilder: (r: Record<string, any>) => `${r.ten_dangnhap} – ${r.ho_ten}`,
}

const LOP_FK = {
  table: 'lop_hoc',
  valueKey: 'id',
  labelBuilder: (r: Record<string, any>) => r.ten_lop || `Lớp ${r.id}`,
}

const BAI_DOC_FK = {
  table: 'bai_doc',
  valueKey: 'id',
  labelBuilder: (r: Record<string, any>) => `[Lớp ${r.lop_id}] ${r.ten_bai}`,
}

const BAI_LOP1_P1_FK = {
  table: 'bai_hoc_lop1_phan1',
  valueKey: 'id',
  labelBuilder: (r: Record<string, any>) => `[Tuần #${r.tuan_id}] ${r.ten_bai_hoc}`,
}

const BAI_LUYEN_FK = {
  table: 'bai_luyen_viet',
  valueKey: 'id',
  labelBuilder: (r: Record<string, any>) => `[Lớp ${r.lop_id}] ${r.ten_bai}`,
}

export default function TienTrinhHocSinhPage() {
  return (
    <SqlTableManager
      tableName="tien_trinh_hoc_sinh"
      title="Tiến trình Học tập Học sinh Tiểu học"
      icon="📈"
      description="Theo dõi tiến độ đọc âm/từ/câu, đọc đoạn văn và luyện viết của học sinh (Bảng tien_trinh_hoc_sinh)"
      primaryKey="id"
      filters={[
        { key: 'lop_id', label: 'Khối lớp', fk: LOP_FK },
        {
          key: 'loai_bai',
          label: 'Loại bài',
          options: [
            { value: 'doc_am_tu_cau', label: 'Đọc âm / từ / câu' },
            { value: 'doan_van', label: 'Đoạn văn' },
            { value: 'luyen_viet', label: 'Luyện viết' },
          ],
        },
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
        { key: 'nguoi_dung_id', label: 'Học sinh', sqlType: 'int', type: 'fk', required: true, fk: USER_FK },
        { key: 'lop_id', label: 'Lớp', sqlType: 'tinyint', type: 'fk', required: true, fk: LOP_FK },
        {
          key: 'loai_bai',
          label: 'Loại bài học',
          sqlType: 'enum',
          type: 'enum',
          required: true,
          enumOptions: [
            { value: 'doc_am_tu_cau', label: 'Đọc âm / từ / câu' },
            { value: 'doan_van', label: 'Đoạn văn' },
            { value: 'luyen_viet', label: 'Luyện viết' },
          ],
        },
        { key: 'bai_doc_id', label: 'Bài đọc (Đoạn văn)', sqlType: 'int', type: 'fk', fk: BAI_DOC_FK },
        { key: 'bai_lop1_p1_id', label: 'Bài Lớp 1 Phần 1', sqlType: 'int', type: 'fk', fk: BAI_LOP1_P1_FK },
        { key: 'bai_luyen_id', label: 'Bài luyện viết', sqlType: 'int', type: 'fk', fk: BAI_LUYEN_FK },
        {
          key: 'trang_thai',
          label: 'Trạng thái',
          sqlType: 'enum',
          type: 'enum',
          defaultValue: 'chua_bat_dau',
          enumOptions: [
            { value: 'chua_bat_dau', label: 'Chưa bắt đầu' },
            { value: 'dang_hoc', label: 'Đang học' },
            { value: 'hoan_thanh', label: 'Hoàn thành' },
          ],
        },
        { key: 'che_do_hoc', label: 'Chế độ học (1=Mẫu, 2=Từ khó, 3=Theo mẫu)', sqlType: 'tinyint', type: 'number' },
        { key: 'ngay_cap_nhat', label: 'Ngày cập nhật', sqlType: 'datetime', type: 'datetime', readOnly: true },
      ]}
    />
  )
}

