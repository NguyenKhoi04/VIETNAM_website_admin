import SqlTableManager from '../../components/SqlTableManager'

const VUNG_MIEN_FK = {
  table: 'tu_vung_vung_mien',
  valueKey: 'id',
  labelBuilder: (r: Record<string, any>) => `${r.tu_mien_bac} / ${r.tu_mien_trung} / ${r.tu_mien_nam}`,
}

const CHU_AM_FK = {
  table: 'chu_am_van',
  valueKey: 'id',
  labelBuilder: (r: Record<string, any>) => r.noi_dung || `ID #${r.id}`,
}

export default function MauNhanDienPage() {
  return (
    <SqlTableManager
      tableName="mau_nhan_dien"
      title="Thư viện Mẫu nhận diện AI"
      icon="🧠"
      description="Quản lý mẫu đối tượng (chữ cái, con vật, đồ vật, thực vật...) dùng cho AI nhận diện hình ảnh (Bảng mau_nhan_dien)"
      primaryKey="id"
      filters={[
        {
          key: 'loai_mau',
          label: 'Loại mẫu',
          options: [
            { value: 'chu_cai', label: 'Chữ cái' },
            { value: 'con_vat', label: 'Con vật' },
            { value: 'do_vat', label: 'Đồ vật' },
            { value: 'thuc_vat', label: 'Thực vật' },
            { value: 'nguoi', label: 'Con người' },
            { value: 'khac', label: 'Khác' },
          ],
        },
      ]}
      columns={[
        {
          key: 'loai_mau',
          label: 'Loại mẫu',
          sqlType: 'enum',
          type: 'enum',
          required: true,
          defaultValue: 'khac',
          enumOptions: [
            { value: 'chu_cai', label: 'Chữ cái' },
            { value: 'con_vat', label: 'Con vật' },
            { value: 'do_vat', label: 'Đồ vật' },
            { value: 'thuc_vat', label: 'Thực vật' },
            { value: 'nguoi', label: 'Người' },
            { value: 'khac', label: 'Khác' },
          ],
        },
        { key: 'ten_tv', label: 'Tên tiếng Việt', sqlType: 'varchar(200)', type: 'textarea', longText: true, rows: 10, minWidth: 280, required: true },
        { key: 'ten_en', label: 'Tên tiếng Anh', sqlType: 'varchar(200)', type: 'textarea', longText: true, rows: 10, minWidth: 280 },
        { key: 'tu_khoa_nhan', label: 'Từ khóa AI nhận diện (JSON tags)', sqlType: 'varchar(300)', type: 'textarea', longText: true, rows: 10, minWidth: 360 },
        { key: 'vung_mien_id', label: 'Từ vựng vùng miền', sqlType: 'int', type: 'fk', fk: VUNG_MIEN_FK },
        { key: 'chu_am_id', label: 'Liên kết Chữ/Âm', sqlType: 'int', type: 'fk', fk: CHU_AM_FK },
        { key: 'dung_cho_lop', label: 'Dùng cho lớp', sqlType: 'varchar(50)', type: 'text', placeholder: '1,2,3 hoặc nn' },
        { key: 'hinh_anh_chuan', label: 'Hình ảnh chuẩn', sqlType: 'varchar(500)', type: 'image' },
        { key: 'am_thanh_tv', label: 'Âm thanh Tiếng Việt', sqlType: 'varchar(500)', type: 'audio' },
        { key: 'am_thanh_en', label: 'Âm thanh Tiếng Anh', sqlType: 'varchar(500)', type: 'audio' },
      ]}
    />
  )
}

