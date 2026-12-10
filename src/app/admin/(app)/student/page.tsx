import { Suspense } from "react";
import StudentDetail from "./StudentDetail";

export default function StudentPage() {
  return (
    <Suspense fallback={<p className="text-muted">Loading…</p>}>
      <StudentDetail />
    </Suspense>
  );
}
