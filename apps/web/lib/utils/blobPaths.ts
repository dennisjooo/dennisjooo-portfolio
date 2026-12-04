const BLOG_BLOB_PREFIX = "blog";
const CERTIFICATIONS_BLOB_PREFIX = "certifications";

export function blogBlobFolder(slug: string): string {
  return `${BLOG_BLOB_PREFIX}/${slug}`;
}

export function certificationsBlobFolder(id?: string): string {
  return id
    ? `${CERTIFICATIONS_BLOB_PREFIX}/${id}`
    : CERTIFICATIONS_BLOB_PREFIX;
}

export function certificationsBlobPrefix(id: string): string {
  return `${certificationsBlobFolder(id)}/`;
}

export function blogBlobObjectPath(slug: string, filename: string): string {
  return `${blogBlobFolder(slug)}/${filename}`;
}

export function blogBlobPathnamePrefix(slug: string): string {
  return `/${blogBlobFolder(slug)}/`;
}
