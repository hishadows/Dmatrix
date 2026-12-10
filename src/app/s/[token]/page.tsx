import type { Metadata } from "next";
import { Suspense } from "react";
import StudentPortal from "./StudentPortal";
import { DanceLoader } from "@/components/DanceLoader";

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
    <Suspense fallback={<DanceLoader screen />}>
      <Portal params={params} />
    </Suspense>
  );
}
