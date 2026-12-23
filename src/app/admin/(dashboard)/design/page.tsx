import type { Metadata } from "next";
import { DesignGuideClient } from "@/components/admin/design-guide-client";

export const metadata: Metadata = {
  title: "Design System | Tanapat CMS",
};

export default function AdminDesignPage() {
  return <DesignGuideClient />;
}
