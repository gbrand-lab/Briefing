"use client";
import { useParams } from "next/navigation";
import { BriefingPortal } from "@/components/briefing/portal";

export default function BriefingPage() {
  const { token } = useParams<{ token: string }>();
  return <BriefingPortal token={token} />;
}
