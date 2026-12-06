import SqlTableManager from '../../components/SqlTableManager'

const USER_FK = {
  table: 'nguoi_dung',
  valueKey: 'id_nguoi_dung',
  labelBuilder: (r: Record<string, any>) => `${r.ten_dangnhap} – ${r.ho_ten}`,
}

const BAI_TAP_FK = {
  table: 'bai_tap_ky_nang',
  valueKey: 'id',
  labelBuilder: (r: Record<string, any>) => `${r.tu_tv} (Bài #${r.bai_hoc_id})`,
}

export default function KetQuaChinhTaNnPage() {
  return (
    <SqlTableManager
      tableName="ket_qua_chinh_ta"
      title="Kết quả Luyện Chính tả Người nước ngoài"
      icon="✍️"
      description="Lịch sử câu trả lời nghe – viết chính tả của học viên người nước ngoài (Bảng ket_qua_chinh_ta)"
      primaryKey="id"
      filters={[
        {
          key: 'dung_sai',
          label: 'Kết quả',
          options: [
            { value: 1, label: 'Đúng (1)' },
            { value: 0, label: 'Sai (0)' },
          ],
        },
      ]}
      columns={[
        { key: 'nguoi_dung_id', label: 'Học viên', sqlType: 'int', type: 'fk', required: true, fk: USER_FK },
        { key: 'bai_tap_id', label: 'Bài tập kỹ năng', sqlType: 'int', type: 'fk', required: true, fk: BAI_TAP_FK },
        { key: 'dap_an_nguoi_dung', label: 'Câu trả lời người dùng nhập', sqlType: 'varchar(300)', type: 'textarea', longText: true, rows: 10, minWidth: 380, required: true },
        { key: 'dung_sai', label: 'Đúng / Sai', sqlType: 'tinyint(1)', type: 'boolean', defaultValue: 1, trueLabel: 'Đúng', falseLabel: 'Sai' },
        { key: 'ngay_lam', label: 'Ngày làm bài', sqlType: 'datetime', type: 'datetime', readOnly: true },
      ]}
    />
  )
}

