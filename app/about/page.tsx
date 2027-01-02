import type { Metadata } from "next";

import { AboutPage } from "@/components/about/about-page";
import { SiteFooter } from "@/components/landing/site-footer";
import { SiteHeader } from "@/components/landing/site-header";

export const metadata: Metadata = {
  title: "About | StudyMate AI",
  description:
    "Learn about StudyMate AI, its mission to make learning more organized and accessible, and the developer behind the platform.",
};

export default function AboutPageRoute() {
  return (
    <>
      <SiteHeader />
      <main>
        <AboutPage />
      </main>
      <SiteFooter />
    </>
  );
}
