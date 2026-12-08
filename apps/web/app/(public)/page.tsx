import type { Metadata } from "next";
import Hero from "@/components/landing/hero/Hero";
import About from "@/components/landing/about/About";
import WorkExperience from "@/components/landing/work-experience/WorkExperience";
import FeaturedProjects from "@/components/landing/featured-projects/FeaturedProjects";
import dynamic from "next/dynamic";
import { resolveAboutContent } from "@/lib/content/aboutContent";
import { HomeEffects } from "@/components/landing/home/HomeEffects";
import {
  SITE_URL,
  SITE_NAME,
  SITE_DESCRIPTION,
  SITE_PORTFOLIO_NAME,
} from "@/lib/constants/site";
import { getSiteConfig, getWorkExperience, getContacts } from "@/lib/data/site";
import { getFeaturedProjects } from "@/lib/data/blogs";

export const revalidate = 60;

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
};

const SectionPlaceholder = () => <div className="min-h-[50vh] bg-background" />;

const Skills = dynamic(() => import("@/components/landing/skills/Skills"), {
  loading: SectionPlaceholder,
});
const Contacts = dynamic(
  () => import("@/components/landing/contacts/Contacts"),
  {
    loading: SectionPlaceholder,
  },
);

const BackToTop = dynamic(() => import("@/components/shared/scroll/BackToTop"));

export default async function Home() {
  const [projects, config, workExperience, contactLinks] = await Promise.all([
    getFeaturedProjects(),
    getSiteConfig(),
    getWorkExperience(),
    getContacts(),
  ]);

  const profileImageUrl = config?.profileImageUrl ?? undefined;
  const aboutContent = resolveAboutContent(config?.aboutSections);

  const personSchema = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: SITE_NAME,
    url: SITE_URL,
    description: SITE_DESCRIPTION,
    jobTitle: "AI/ML Engineer",
    worksFor: {
      "@type": "Organization",
      name: "Sinar Mas Land",
    },
    alumniOf: {
      "@type": "CollegeOrUniversity",
      name: "Universitas Prasetiya Mulya",
    },
    sameAs: contactLinks
      .filter((c) => c.href.startsWith("http"))
      .map((c) => c.href),
    knowsAbout: [
      "Artificial Intelligence",
      "Machine Learning",
      "Data Science",
      "Web Development",
      "Statistics",
    ],
  };

  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_PORTFOLIO_NAME,
    url: SITE_URL,
    description: SITE_DESCRIPTION,
    author: {
      "@type": "Person",
      name: SITE_NAME,
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
      />
      <div id="home-hero" className="sticky top-0 z-0 min-h-dvh w-full">
        <Hero />
      </div>

      <div
        id="home-content"
        className="relative z-10 border-t border-border bg-background"
      >
        <About profileImageUrl={profileImageUrl} aboutContent={aboutContent} />
        <WorkExperience workExperience={workExperience} />
        <FeaturedProjects projects={projects} />
        <Skills />
        <Contacts contacts={contactLinks} />
      </div>

      <BackToTop />
      <HomeEffects />
    </>
  );
}
