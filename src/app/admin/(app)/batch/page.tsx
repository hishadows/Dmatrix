import { Suspense } from "react";
import BatchForm from "./BatchForm";
import { DanceLoader } from "@/components/DanceLoader";

export default function BatchPage() {
  return (
    <Suspense fallback={<DanceLoader />}>
      <BatchForm />
    </Suspense>
  );
}
