import {
  AtSign,
  Camera,
  Feather,
  Landmark,
  Layers,
  Undo2,
  User,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  /** A homepage section id, unless `href` points elsewhere. */
  id: string;
  label: string;
  icon: LucideIcon;
  href?: string;
}

export const navItems: NavItem[] = [
  { id: "home", label: "Home", icon: Undo2 },
  { id: "about", label: "About", icon: User },
  { id: "work", label: "Work", icon: Landmark },
  { id: "skills", label: "Skills", icon: Layers },
  { id: "contact", label: "Contact", icon: AtSign },
  { id: "blogs", label: "Blog", href: "/blogs", icon: Feather },
  { id: "shots", label: "Shots", href: "/shots", icon: Camera },
];
