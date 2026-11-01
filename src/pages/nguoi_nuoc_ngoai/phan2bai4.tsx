// ============================================================================
// phan2bai4.tsx – Quản lý bài tập tổng hợp Phần 2 – Bài 4 (A1)
// Chuyển đổi toàn diện sang giao diện Quản trị viên (Admin)
// ============================================================================
import ExerciseAdminManager, { AdminExerciseTab } from './ExerciseAdminManager'
import { P2B4_DATA } from './exerciseData'

interface Phan2Bai4Props {
  /** Tab cần mở mặc định từ sidebar navigation */
  defaultTab?: AdminExerciseTab
}

export default function Phan2Bai4({ defaultTab = 'full' }: Phan2Bai4Props) {
  return (
    <ExerciseAdminManager
      lessonId="p2b4"
      title="Phần 2 – Bài 4"
      level="A1"
      week={4}
      description="Quản trị ngân hàng bài tập tổng hợp A1: trắc nghiệm, điền từ, ngữ pháp, hội thoại và nghe – điền từ"
      defaultTab={defaultTab}
      initialData={P2B4_DATA}
    />
  )
}
