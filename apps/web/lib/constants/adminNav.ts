import type { ComponentType } from "react";
import {
  HomeIcon,
  DocumentTextIcon,
  AcademicCapIcon,
  UserCircleIcon,
  BriefcaseIcon,
  IdentificationIcon,
  LinkIcon,
  PhotoIcon,
} from "@heroicons/react/24/outline";

export const ADMIN_CONSOLE_LABEL = "Mission Control";

export type AdminNavItem = {
  name: string;
  href: string;
  icon: ComponentType<{ className?: string }>;
  dashboardTitle?: string;
  description?: string;
  stat?: string;
  countKey?:
    "blogs" | "shots" | "workExperience" | "certifications" | "contacts";
  create?: {
    href: string;
    label: string;
  };
};

export type AdminNavGroup = {
  label: string | null;
  items: AdminNavItem[];
};

export const adminNavGroups: AdminNavGroup[] = [
  {
    label: null,
    items: [{ name: "Dashboard", href: "/admin", icon: HomeIcon }],
  },
  {
    label: "Content",
    items: [
      {
        name: "Blogs & Projects",
        href: "/admin/blogs",
        countKey: "blogs",
        icon: DocumentTextIcon,
        dashboardTitle: "Editorial Content",
        description: "Posts, projects, and long-form writing.",
        stat: "Manage Posts",
        create: { href: "/admin/blogs/new", label: "New Post" },
      },
      {
        name: "Shots",
        href: "/admin/shots",
        countKey: "shots",
        icon: PhotoIcon,
        dashboardTitle: "Photo Log",
        description: "Photos on the public gallery.",
        stat: "Manage Photos",
        create: { href: "/admin/shots/new", label: "New Photo" },
      },
      {
        name: "Work Experience",
        href: "/admin/work-experience",
        countKey: "workExperience",
        icon: BriefcaseIcon,
        description: "Career timeline and professional roles.",
        stat: "View All",
        create: {
          href: "/admin/work-experience/new",
          label: "New Experience",
        },
      },
      {
        name: "Certifications",
        href: "/admin/certifications",
        countKey: "certifications",
        icon: AcademicCapIcon,
        description: "Licenses, credentials, and achievements.",
        stat: "View All",
        create: {
          href: "/admin/certifications/new",
          label: "New Certification",
        },
      },
    ],
  },
  {
    label: "Settings",
    items: [
      {
        name: "Contacts",
        href: "/admin/contacts",
        countKey: "contacts",
        icon: LinkIcon,
        description: "Social links and contact channels.",
        stat: "View All",
        create: { href: "/admin/contacts/new", label: "New Contact" },
      },
      {
        name: "About",
        href: "/admin/about",
        icon: IdentificationIcon,
        description: "Bio, introduction, and personal details.",
        stat: "Edit",
      },
      {
        name: "Profile",
        href: "/admin/profile",
        icon: UserCircleIcon,
        dashboardTitle: "Profile Config",
        description: "Site settings and preferences.",
        stat: "Settings",
      },
    ],
  },
];

export function formatMobileNavGroupLabel(label: string | null): string | null {
  if (!label) return null;
  const labeled = adminNavGroups.filter((group) => group.label);
  const index = labeled.findIndex((group) => group.label === label);
  if (index === -1) return label;
  return `${String(index + 1).padStart(2, "0")}. ${label}`;
}

export function isActiveAdminPath(pathname: string, href: string): boolean {
  return href === "/admin" ? pathname === href : pathname.startsWith(href);
}

export const adminNavItems = adminNavGroups.flatMap((group) => group.items);

export const adminCreateActions = adminNavItems.flatMap((item) =>
  item.create ? [{ ...item.create, icon: item.icon }] : [],
);

export const adminDashboardCards = adminNavGroups.flatMap((group) =>
  group.items
    .filter((item) => item.href !== "/admin")
    .map((item) => ({
      title: item.dashboardTitle ?? item.name,
      description: item.description ?? "",
      href: item.href,
      icon: item.icon,
      stat: item.stat ?? "View All",
      countKey: item.countKey,
      isSetting: group.label === "Settings",
    })),
);
