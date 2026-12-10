import { Suspense } from "react";
import StudentDetail from "./StudentDetail";
import { DanceLoader } from "@/components/DanceLoader";

export default function StudentPage() {
  return (
    <Suspense fallback={<DanceLoader />}>
      <StudentDetail />
    </Suspense>
  );
}
