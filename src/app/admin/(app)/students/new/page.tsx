import { Suspense } from "react";
import AddStudentForm from "./AddStudentForm";
import { DanceLoader } from "@/components/DanceLoader";

export default function AddStudentPage() {
  return (
    <Suspense fallback={<DanceLoader />}>
      <AddStudentForm />
    </Suspense>
  );
}
