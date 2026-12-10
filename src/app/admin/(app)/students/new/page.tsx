import { Suspense } from "react";
import AddStudentForm from "./AddStudentForm";

export default function AddStudentPage() {
  return (
    <Suspense fallback={<p className="text-muted">Loading…</p>}>
      <AddStudentForm />
    </Suspense>
  );
}
