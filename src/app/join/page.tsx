import type { Metadata } from "next";
import JoinForm from "./JoinForm";

export const metadata: Metadata = {
  title: "Join DMatrix: student profile",
  description: "Set up your DMatrix student profile.",
  robots: { index: false, follow: false },
};

export default function JoinPage() {
  return <JoinForm />;
}
