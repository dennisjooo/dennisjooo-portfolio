import type { useTRPCClient } from "@/lib/trpc/client";
import type { BlogType, BlogStatus } from "@/lib/types/blog";
import type { RecordStatus } from "@/schemas/record-status";

export type AdminListEntity =
  "blogs" | "certifications" | "workExperience" | "contacts" | "shots";

export type TRPCClient = ReturnType<typeof useTRPCClient>;

export type AdminListInput = {
  limit: number;
  cursor?: string | null;
  sortBy?: string | null;
  sortOrder?: "asc" | "desc" | null;
  q?: string;
  type?: BlogType;
  status?: string;
};

export function fetchAdminList(
  client: TRPCClient,
  entity: AdminListEntity,
  input: AdminListInput,
) {
  switch (entity) {
    case "blogs":
      return client.blogs.adminList.query({
        ...input,
        status: input.status as BlogStatus | undefined,
      });
    case "certifications":
      return client.certifications.adminList.query(input);
    case "workExperience":
      return client.workExperience.adminList.query(input);
    case "contacts":
      return client.contacts.adminList.query(input);
    case "shots":
      return client.shots.adminList.query({
        ...input,
        status: input.status as RecordStatus | undefined,
      });
  }
}

export function fetchAdminItem(
  client: TRPCClient,
  entity: AdminListEntity,
  id: string,
) {
  switch (entity) {
    case "blogs":
      return client.blogs.getById.query({ id });
    case "certifications":
      return client.certifications.getById.query({ id });
    case "workExperience":
      return client.workExperience.getById.query({ id });
    case "contacts":
      return client.contacts.getById.query({ id });
    case "shots":
      return client.shots.adminById.query({ id });
  }
}

export function createAdminItem(
  client: TRPCClient,
  entity: AdminListEntity,
  data: Record<string, unknown>,
) {
  switch (entity) {
    case "blogs":
      return client.blogs.create.mutate(data as never);
    case "certifications":
      return client.certifications.create.mutate(data as never);
    case "workExperience":
      return client.workExperience.create.mutate(data as never);
    case "contacts":
      return client.contacts.create.mutate(data as never);
    case "shots":
      return client.shots.create.mutate(data as never);
  }
}

export function updateAdminItem(
  client: TRPCClient,
  entity: AdminListEntity,
  id: string,
  data: Record<string, unknown>,
) {
  switch (entity) {
    case "blogs":
      return client.blogs.update.mutate({ id, ...data } as never);
    case "certifications":
      return client.certifications.update.mutate({ id, ...data } as never);
    case "workExperience":
      return client.workExperience.update.mutate({ id, ...data } as never);
    case "contacts":
      return client.contacts.update.mutate({ id, ...data } as never);
    case "shots":
      return client.shots.update.mutate({ id, shot: data } as never);
  }
}

export function deleteAdminItem(
  client: TRPCClient,
  entity: AdminListEntity,
  id: string,
) {
  switch (entity) {
    case "blogs":
      return client.blogs.delete.mutate({ id });
    case "certifications":
      return client.certifications.delete.mutate({ id });
    case "workExperience":
      return client.workExperience.delete.mutate({ id });
    case "contacts":
      return client.contacts.delete.mutate({ id });
    case "shots":
      return client.shots.remove.mutate({ id });
  }
}

export function reorderAdminEntity(
  client: TRPCClient,
  entity: AdminListEntity,
  items: { id: string; order: number }[],
) {
  switch (entity) {
    case "workExperience":
      return client.workExperience.reorder.mutate({ items });
    case "contacts":
      return client.contacts.reorder.mutate({ items });
    default:
      return Promise.resolve({ ok: true });
  }
}
