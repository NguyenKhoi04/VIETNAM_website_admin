// ============================================================================
// phan3bai5.tsx – Quản lý bài tập tổng hợp Phần 3 – Bài 5 (A2)
// Chuyển đổi toàn diện sang giao diện Quản trị viên (Admin)
// ============================================================================
import ExerciseAdminManager, { AdminExerciseTab } from './ExerciseAdminManager'
import { P3B5_DATA } from './exerciseData'

interface Phan3Bai5Props {
  /** Tab cần mở mặc định từ sidebar navigation */
  defaultTab?: AdminExerciseTab
}

export default function Phan3Bai5({ defaultTab = 'full' }: Phan3Bai5Props) {
  return (
    <ExerciseAdminManager
      lessonId="p3b5"
      title="Phần 3 – Bài 5"
      level="A2"
      week={5}
      description="Quản trị ngân hàng bài tập tổng hợp nâng cao A2: trắc nghiệm, điền từ, ngữ pháp, hội thoại và nghe – điền từ"
      defaultTab={defaultTab}
      initialData={P3B5_DATA}
    />
  )
}
