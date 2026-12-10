import { Suspense } from "react";
import BatchForm from "./BatchForm";

export default function BatchPage() {
  return (
    <Suspense fallback={<p className="text-muted">Loading…</p>}>
      <BatchForm />
    </Suspense>
  );
}
