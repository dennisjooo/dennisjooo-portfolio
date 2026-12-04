import { SHOT_COPY, STATUS_LABELS } from "@/components/shots/shot-copy";
import {
  BLOG_STATUS_LABELS,
  BLOG_TYPE_LABELS,
} from "@/lib/constants/blogStatus";
import type { useTRPCClient } from "@/lib/trpc/client";
import {
  BLOG_STATUSES,
  BLOG_TYPES,
  type BlogStatus,
  type BlogType,
} from "@/lib/types/blog";
import type { Page } from "@/lib/types/pagination";
import { RECORD_STATUSES, type RecordStatus } from "@/schemas/record-status";

type Client = ReturnType<typeof useTRPCClient>;

export type AdminListInput = {
  limit: number;
  cursor?: string | null;
  sortBy?: string | null;
  sortOrder?: "asc" | "desc" | null;
  q?: string;
  type?: string;
  status?: string;
};

export type AdminFilter = {
  key: "type" | "status";
  ariaLabel: string;
  allLabel: string;
  options: readonly { value: string; label: string }[];
};

type AdminEntity = {
  itemName: string;
  path: string;
  searchPlaceholder?: string;
  filters?: readonly AdminFilter[];
  list: (client: Client, input: AdminListInput) => Promise<Page<unknown>>;
  remove?: (client: Client, id: string) => Promise<unknown>;
  reorder?: (
    client: Client,
    items: { id: string; order: number }[],
  ) => Promise<unknown>;
};

type AdminFormEntity = AdminEntity & {
  get: (client: Client, id: string) => Promise<unknown>;
  create: (client: Client, data: never) => Promise<unknown>;
  update: (client: Client, id: string, data: object) => Promise<unknown>;
};

function options<T extends string>(
  values: readonly T[],
  labels: Record<T, string>,
) {
  return values.map((value) => ({ value, label: labels[value] }));
}

export const ADMIN_FORM_ENTITIES = {
  blogs: {
    itemName: "blog",
    path: "/admin/blogs",
    searchPlaceholder: "Search by title...",
    filters: [
      {
        key: "type",
        ariaLabel: "Filter by type",
        allLabel: "All types",
        options: options(BLOG_TYPES, BLOG_TYPE_LABELS),
      },
      {
        key: "status",
        ariaLabel: "Filter by status",
        allLabel: "All statuses",
        options: options(BLOG_STATUSES, BLOG_STATUS_LABELS),
      },
    ],
    list: (client, input) =>
      client.blogs.adminList.query({
        ...input,
        type: input.type as BlogType | undefined,
        status: input.status as BlogStatus | undefined,
      }),
    get: (client, id) => client.blogs.getById.query({ id }),
    create: (client, data) => client.blogs.create.mutate(data),
    update: (client, id, data) =>
      client.blogs.update.mutate({ id, ...data } as never),
    remove: (client, id) => client.blogs.delete.mutate({ id }),
  },
  certifications: {
    itemName: "certification",
    path: "/admin/certifications",
    list: (client, input) => client.certifications.adminList.query(input),
    get: (client, id) => client.certifications.getById.query({ id }),
    create: (client, data) => client.certifications.create.mutate(data),
    update: (client, id, data) =>
      client.certifications.update.mutate({ id, ...data } as never),
    remove: (client, id) => client.certifications.delete.mutate({ id }),
  },
  workExperience: {
    itemName: "work experience",
    path: "/admin/work-experience",
    list: (client, input) => client.workExperience.adminList.query(input),
    get: (client, id) => client.workExperience.getById.query({ id }),
    create: (client, data) => client.workExperience.create.mutate(data),
    update: (client, id, data) =>
      client.workExperience.update.mutate({ id, ...data } as never),
    remove: (client, id) => client.workExperience.delete.mutate({ id }),
    reorder: (client, items) => client.workExperience.reorder.mutate({ items }),
  },
  contacts: {
    itemName: "contact",
    path: "/admin/contacts",
    list: (client, input) => client.contacts.adminList.query(input),
    get: (client, id) => client.contacts.getById.query({ id }),
    create: (client, data) => client.contacts.create.mutate(data),
    update: (client, id, data) =>
      client.contacts.update.mutate({ id, ...data } as never),
    remove: (client, id) => client.contacts.delete.mutate({ id }),
    reorder: (client, items) => client.contacts.reorder.mutate({ items }),
  },
} satisfies Record<string, AdminFormEntity>;

export const ADMIN_ENTITIES = {
  ...ADMIN_FORM_ENTITIES,
  shots: {
    itemName: "photo",
    path: "/admin/shots",
    searchPlaceholder: "Search title or place...",
    filters: [
      {
        key: "status",
        ariaLabel: SHOT_COPY.admin.statusFilterLabel,
        allLabel: "All statuses",
        options: options(RECORD_STATUSES, STATUS_LABELS),
      },
    ],
    list: (client, input) =>
      client.shots.adminList.query({
        ...input,
        status: input.status as RecordStatus | undefined,
      }),
  },
} satisfies Record<string, AdminEntity>;

export type AdminEntityKey = keyof typeof ADMIN_ENTITIES;
export type AdminFormEntityKey = keyof typeof ADMIN_FORM_ENTITIES;

export function adminEntity(key: AdminEntityKey): AdminEntity {
  return ADMIN_ENTITIES[key];
}
