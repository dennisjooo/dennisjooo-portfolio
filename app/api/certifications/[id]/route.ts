import { createCrudHandlers } from "@/lib/api/crudRouteFactory";
import { db, certifications } from "@/lib/db";
import { eq } from "drizzle-orm";
import {
  requireAuth,
  isAuthError,
  mutationResponse,
  errorResponse,
} from "@/lib/api/apiHelpers";
import { deleteCertificationBlobs } from "@/lib/utils/certificationBlobs";

const crud = createCrudHandlers(certifications, "certification");

export const GET = crud.GET;
export const PUT = crud.PUT;

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const authResult = await requireAuth();
  if (isAuthError(authResult)) return authResult;

  const { id } = await params;

  try {
    const [certification] = await db
      .select()
      .from(certifications)
      .where(eq(certifications.id, id));

    if (!certification) {
      return errorResponse("Certification not found", 404);
    }

    await db.delete(certifications).where(eq(certifications.id, id));

    deleteCertificationBlobs(id, certification.link).catch((err) =>
      console.error("Failed to delete certification blobs:", err),
    );

    return mutationResponse({});
  } catch (error) {
    console.error("Failed to delete certification:", error);
    return errorResponse("Failed to delete certification");
  }
}
