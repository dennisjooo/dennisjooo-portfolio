import packageJson from "@/package.json";
import {
  SITE_PORTFOLIO_NAME,
  SITE_TAGLINE,
  SITE_URL,
} from "@/lib/constants/site";
import { defaultContactLinks } from "@/lib/content/defaultContactLinks";
import { resolveAboutContent } from "@/lib/content/aboutContent";
import { skillCategories } from "@/lib/content/skillContent";
import type { Blog } from "@/lib/db/schema";
import { normalizeResponsibilities } from "@/lib/db/siteQueries";
import { resolveBlogSlug } from "@/lib/utils/urlHelpers";
import type { ShotIndexEntry } from "@/schemas/shot-dto";
import type { SiteManifestData } from "./types";
import type { SitemapEntry } from "./types";

export function buildSitemapEntries(data: SiteManifestData): SitemapEntry[] {
  const now = new Date();
  const blogPages: SitemapEntry[] = [...data.projects, ...data.blogPosts].map(
    (entry) => ({
      url: `${SITE_URL}/blogs/${resolveBlogSlug(entry.title, entry.slug)}`,
      lastModified: new Date(entry.date),
      changeFrequency: "monthly",
      priority: entry.type === "project" ? 0.6 : 0.5,
    }),
  );

  const staticPages: SitemapEntry[] = [
    {
      url: SITE_URL,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 1.0,
    },
    {
      url: `${SITE_URL}/blogs`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/shots`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/llms.txt`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/llms-full.txt`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
    },
  ];

  const shotPages: SitemapEntry[] = data.shots.map((shot) => ({
    url: `${SITE_URL}/shots/${shot.id}`,
    lastModified: new Date(shot.takenAt),
    changeFrequency: "yearly",
    priority: 0.4,
  }));

  return [...staticPages, ...blogPages, ...shotPages];
}

function aboutText(data: SiteManifestData): string {
  const sections = resolveAboutContent(data.siteConfig?.aboutSections);
  return sections
    .map((section) => `## ${section.title}\n\n${section.body}`)
    .join("\n\n");
}

function formatProjectSection(data: SiteManifestData): string {
  if (data.projects.length === 0) {
    return "";
  }

  const sections = data.projects.map((project) => {
    const slug = resolveBlogSlug(project.title, project.slug);
    const links =
      project.links && project.links.length > 0
        ? `\n**Links:**\n${project.links.map((link) => `- ${link.text}: ${link.url}`).join("\n")}`
        : "";
    const portfolioLink = `\n- Portfolio: ${SITE_URL}/blogs/${slug}\n- Markdown: ${SITE_URL}/blogs/${slug}.md`;

    return `### ${project.title}
${project.description}${links}${portfolioLink}`;
  });

  return `## Projects

${sections.join("\n\n---\n\n")}`;
}

function formatBlogSection(data: SiteManifestData): string {
  if (data.blogPosts.length === 0) {
    return "";
  }

  const sections = data.blogPosts.map((post) => {
    const slug = resolveBlogSlug(post.title, post.slug);
    return `### ${post.title}
${post.description}

- Read: ${SITE_URL}/blogs/${slug}
- Markdown: ${SITE_URL}/blogs/${slug}.md`;
  });

  return `## Blog Posts

${sections.join("\n\n")}`;
}

function formatWorkExperience(data: SiteManifestData): string {
  if (data.workExperiences.length === 0) {
    return "";
  }

  const sections = data.workExperiences.map((entry) => {
    const items = normalizeResponsibilities(entry.responsibilities);
    const responsibilities =
      items.length > 0
        ? `\n\n${items.map((item) => `- ${item}`).join("\n")}`
        : "";

    return `### ${entry.title} at ${entry.company} (${entry.date})${responsibilities}`;
  });

  return `## Work Experience

${sections.join("\n\n")}`;
}

function formatShots(data: SiteManifestData): string {
  if (data.shots.length === 0) {
    return "";
  }

  const items = data.shots.map((shot) => {
    const details = [shot.place, shot.takenAt.slice(0, 10)]
      .filter(Boolean)
      .join(", ");
    return `- [${shot.title}](${SITE_URL}/shots/${shot.id}): ${details}`;
  });

  return `## Shots

Photos taken by Dennis.

${items.join("\n")}`;
}

function formatSkills(): string {
  const categories = skillCategories.map(
    (category) => `- **${category.title}:** ${category.skills.join(", ")}`,
  );

  return `## Skills & Technologies

${categories.join("\n")}`;
}

function formatCertifications(data: SiteManifestData): string {
  if (data.certifications.length === 0) {
    return "";
  }

  const items = data.certifications.map(
    (cert) =>
      `- **${cert.title}** - ${cert.issuer} (${cert.date}): ${cert.description}${cert.link ? ` — ${cert.link}` : ""}`,
  );

  return `## Certifications

${items.join("\n")}`;
}

function formatContact(data: SiteManifestData): string {
  const contactLines =
    data.contacts.length > 0
      ? data.contacts.map(
          (contact) => `- **${contact.label}:** ${contact.href}`,
        )
      : [
          `- **Portfolio:** ${SITE_URL}`,
          ...defaultContactLinks.map(
            (contact) => `- **${contact.ariaLabel}:** ${contact.href}`,
          ),
        ];

  return `## Contact

${contactLines.join("\n")}`;
}

export function buildLlmsTxt(
  data: SiteManifestData,
  siteDescription: string,
): string {
  const about = aboutText(data);
  const sections = [
    `# ${SITE_PORTFOLIO_NAME}`,
    `> ${siteDescription}`,
    `- **Build version:** v${packageJson.version}`,
    about,
    formatWorkExperience(data),
    formatProjectSection(data),
    formatBlogSection(data),
    formatShots(data),
    formatSkills(),
    formatCertifications(data),
    formatContact(data),
    "## Optional",
    [
      `- [Homepage](${SITE_URL}/): ${SITE_TAGLINE}`,
      `- [Projects & Certifications](${SITE_URL}/blogs): Full project list and certification cards`,
      `- [Shots](${SITE_URL}/shots): Photo gallery`,
      `- [Skills Section](${SITE_URL}/#skills): Skills listed by category`,
      `- [Full text](${SITE_URL}/llms-full.txt): Every visible blog post and project in full markdown`,
    ].join("\n"),
  ];

  return `${sections.filter((section) => section.length > 0).join("\n\n")}\n`;
}

function formatFullEntry(post: Blog): string {
  const slug = resolveBlogSlug(post.title, post.slug);
  return `### ${post.title}

- URL: ${SITE_URL}/blogs/${slug}
- Date: ${post.date}
- Description: ${post.description}

${post.blogPost.trim()}`;
}

function formatFullSection(title: string, posts: Blog[]): string {
  if (posts.length === 0) {
    return "";
  }

  return `## ${title}

${posts.map(formatFullEntry).join("\n\n---\n\n")}`;
}

function formatFullShot(shot: ShotIndexEntry): string {
  const meta = [
    `- URL: ${SITE_URL}/shots/${shot.id}`,
    shot.place ? `- Place: ${shot.place}` : "",
    `- Date: ${shot.takenAt.slice(0, 10)}`,
  ].filter(Boolean);
  const notes = shot.notes.trim();
  return [`### ${shot.title}`, meta.join("\n"), notes]
    .filter(Boolean)
    .join("\n\n");
}

function formatFullShots(data: SiteManifestData): string {
  if (data.shots.length === 0) {
    return "";
  }

  return `## Shots

Photos taken by Dennis.

${data.shots.map(formatFullShot).join("\n\n---\n\n")}`;
}

export function buildLlmsFullTxt(
  data: SiteManifestData,
  siteDescription: string,
): string {
  const sections = [
    `# ${SITE_PORTFOLIO_NAME}`,
    `> ${siteDescription}`,
    `- **Build version:** v${packageJson.version}`,
    `- Full text of every visible blog post and project. Index: ${SITE_URL}/llms.txt`,
    formatFullSection("Projects", data.projects),
    formatFullSection("Blog Posts", data.blogPosts),
    formatFullShots(data),
  ];

  return `${sections.filter((section) => section.length > 0).join("\n\n")}\n`;
}

export function buildPostMarkdown(post: Blog): string {
  return `# ${post.title}

Date: ${post.date}

${post.blogPost.trim()}
`;
}
