import SqlTableManager from '../../components/SqlTableManager'

export default function AmThanhTtsPage() {
  return (
    <SqlTableManager
      tableName="am_thanh_tts"
      title="Thư viện Âm thanh TTS"
      icon="🔊"
      description="Quản lý kho âm thanh phát âm Text-To-Speech, thu âm và upload toàn hệ thống (Bảng am_thanh_tts)"
      primaryKey="id"
      filters={[
        {
          key: 'dinh_dang',
          label: 'Định dạng',
          options: [
            { value: 'wav', label: 'WAV' },
            { value: 'mp3', label: 'MP3' },
            { value: 'ogg', label: 'OGG' },
          ],
        },
        {
          key: 'tao_bang',
          label: 'Nguồn tạo',
          options: [
            { value: 'tts_api', label: 'TTS API' },
            { value: 'thu_am', label: 'Thu âm' },
            { value: 'upload', label: 'Upload' },
          ],
        },
      ]}
      columns={[
        { key: 'ma_key', label: 'Mã Key duy nhất', sqlType: 'varchar(200)', type: 'textarea', longText: true, rows: 10, minWidth: 260, required: true },
        { key: 'van_ban_goc', label: 'Văn bản gốc phát âm', sqlType: 'text', type: 'textarea', longText: true, rows: 12, minWidth: 400, required: true },
        { key: 'ngon_ngu', label: 'Ngôn ngữ', sqlType: 'varchar(10)', type: 'text', defaultValue: 'vi', placeholder: 'vi / en' },
        { key: 'giong_doc', label: 'Giọng đọc TTS', sqlType: 'varchar(100)', type: 'text' },
        { key: 'duong_dan', label: 'File âm thanh', sqlType: 'varchar(500)', type: 'audio', required: true },
        {
          key: 'dinh_dang',
          label: 'Định dạng',
          sqlType: 'enum',
          type: 'enum',
          defaultValue: 'wav',
          enumOptions: [
            { value: 'wav', label: 'WAV' },
            { value: 'mp3', label: 'MP3' },
            { value: 'ogg', label: 'OGG' },
          ],
        },
        { key: 'kich_thuoc', label: 'Kích thước (bytes)', sqlType: 'int', type: 'number' },
        { key: 'thoi_luong_giay', label: 'Thời lượng (giây)', sqlType: 'decimal(6,2)', type: 'number' },
        {
          key: 'tao_bang',
          label: 'Tạo bằng',
          sqlType: 'enum',
          type: 'enum',
          defaultValue: 'tts_api',
          enumOptions: [
            { value: 'tts_api', label: 'TTS API' },
            { value: 'thu_am', label: 'Thu âm' },
            { value: 'upload', label: 'Upload file' },
          ],
        },
        { key: 'ngay_tao', label: 'Ngày tạo', sqlType: 'datetime', type: 'datetime', readOnly: true },
      ]}
    />
  )
}

