import type { Metadata } from "next";
import { Suspense } from "react";
import StudentPortal from "./StudentPortal";

export const metadata: Metadata = {
  title: "Your DMatrix page",
  robots: { index: false, follow: false },
};

async function Portal({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return <StudentPortal token={token} />;
}

export default function StudentLinkPage({ params }: { params: Promise<{ token: string }> }) {
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center text-muted">Loading…</div>}>
      <Portal params={params} />
    </Suspense>
  );
}
