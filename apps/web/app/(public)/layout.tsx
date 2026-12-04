import { ReactNode } from "react";
import { PublicShell } from "@/components/layout/PublicShell";
import { getContacts } from "@/lib/data/site";

export default async function PublicLayout({
  children,
}: {
  children: ReactNode;
}) {
  const contacts = await getContacts();

  return <PublicShell contacts={contacts}>{children}</PublicShell>;
}
