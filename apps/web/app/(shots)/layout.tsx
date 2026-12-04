import type { Metadata } from "next";
import { connection } from "next/server";
import type { ReactNode } from "react";
import { ShotsShell } from "@/components/layout/ShotsShell";
import { resolveContactLinks } from "@/lib/content/defaultContactLinks";
import { getContacts } from "@/lib/data/site";

export const metadata: Metadata = {
  title: "Shots",
  description: "A collection of photos taken by Dennis Jonathan",
};

export default async function ShotsLayout({
  children,
}: {
  children: ReactNode;
}) {
  // Every shots page needs a per-request CSP nonce, so none may be prerendered.
  await connection();
  const contacts = resolveContactLinks(await getContacts());

  return <ShotsShell contacts={contacts}>{children}</ShotsShell>;
}
