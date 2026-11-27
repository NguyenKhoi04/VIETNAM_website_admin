import SqlTableManager from '../../components/SqlTableManager'

const BAI_LUYEN_FK = {
  table: 'bai_luyen_viet',
  valueKey: 'id',
  labelBuilder: (r: Record<string, any>) => `[Lớp ${r.lop_id}] ${r.ten_bai}`,
}

export default function ChuLuyenVietPage() {
  return (
    <SqlTableManager
      tableName="chu_luyen_viet"
      title="Chữ cái & Video Hướng dẫn Luyện viết"
      icon="🖊️"
      description="Quản lý từng chữ cái, từ ghép và video mô phỏng nét viết chuẩn tiểu học (Bảng chu_luyen_viet)"
      primaryKey="id"
      filters={[
        { key: 'bai_luyen_id', label: 'Bài luyện viết', fk: BAI_LUYEN_FK },
      ]}
      columns={[
        { key: 'bai_luyen_id', label: 'Thuộc Bài luyện viết', sqlType: 'int', type: 'fk', required: true, fk: BAI_LUYEN_FK },
        { key: 'ma_key', label: 'Mã Key (VIDEO_MAP)', sqlType: 'varchar(50)', type: 'text', required: true },
        { key: 'nhan_hien_thi', label: 'Nhãn chữ hiển thị', sqlType: 'varchar(100)', type: 'text', required: true },
        { key: 'duong_dan_video', label: 'Đường dẫn Video nét viết', sqlType: 'varchar(500)', type: 'video' },
        { key: 'thu_tu', label: 'Thứ tự', sqlType: 'tinyint', type: 'number', defaultValue: 1 },
      ]}
    />
  )
}

