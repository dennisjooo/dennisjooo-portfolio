import { notFound } from "next/navigation";
import { connection } from "next/server";

// Unknown admin URLs must render dynamically, or the static 404 gets no nonce
// and the CSP blocks its scripts.
export default async function MissingAdminPage() {
  await connection();
  notFound();
}
