import type { AdminStatusFilter, RecordStatus } from "@/schemas/shot";
import type { GallerySortValue } from "@/schemas/shot-sort";

export const SHOT_COPY = {
  siteName: "Dennis' Photo Gallery",
  adminSection: "Admin",
  hero: {
    eyebrow: "Photo gallery",
    title: "Shots",
    caption: "Photos I've taken along the way.",
  },
  backToGallery: "Back to gallery",
  website: "Dennis' website",
  backToAdmin: "Back to all photos",

  loading: "Loading…",
  errorTitle: "Something went wrong.",
  errorBody: "This page could not load. Try again.",
  retry: "Try again",
  readStory: "Read the story",
  notFound: "This photo is not available.",
  pageNotFound: "This page does not exist.",
  emptyGallery: "Nothing here yet. Check back soon.",
  galleryMoreFailed: "More photos could not load.",
  deniedAccess: "This account is not on the list.",
  signOut: "Sign out",
  addedBy: "By",
  viewPhoto: "View photo",
  shotNavLabel: "More photos",
  previousShot: "Previous photo",
  nextShot: "Next photo",
  sortLabel: "Sort",
  sortOptions: {
    "date:desc": "Newest photo",
    "date:asc": "Oldest photo",
    "added:desc": "Recently added",
    "added:asc": "First added",
    "title:asc": "Title A-Z",
    "title:desc": "Title Z-A",
    "place:asc": "Place A-Z",
    "place:desc": "Place Z-A",
  } satisfies Record<GallerySortValue, string>,
  theme: {
    toDark: "Switch to dark mode",
    toLight: "Switch to light mode",
  },

  admin: {
    newShot: "New photo",
    newShotTitle: "New photo",
    editShotTitle: "Edit photo",
    statusFilterLabel: "Status",
    pageSizeLabel: "Rows",
    previousPage: "Previous page",
    nextPage: "Next page",
    pageLabel: "Page",
    resizeColumn: "Resize column",
    keptYes: "Kept",
    keptNo: "—",
  },

  rowActions: {
    column: "Actions",
    menu: "Shot actions",
    edit: "Edit",
    view: "View public page",
    keep: "Mark as keeper",
    unkeep: "Unmark keeper",
  },

  roles: {
    owner: "Owner",
    writer: "Writer",
  },

  columns: {
    title: "Title",
    place: "Place",
    takenAt: "Date",
    createDate: "Added",
    recordStatus: "Status",
    isKept: "Kept",
    notes: "Notes",
    addedBy: "Posted by",
  },

  form: {
    title: "Title",
    titleHint:
      "Optional. Leave blank to name it Untitled and the date it was added.",
    place: "Place",
    placeHint: "Filled from the photo when it has a place or GPS.",
    takenAt: "Date taken",
    takenAtHint:
      "Optional. Taken from the photo when it has a date. Leave blank to use the date it was added. The time is optional too.",
    takenTime: "Time taken",
    pickDate: "Pick a date",
    hintTrigger: "More info",
    notes: "Notes",
    notesHint: "Shown under the photo on the photo page.",
    isKept: "Keeper",
    photo: "Photo",
    photoHint: "JPEG, PNG, or WebP. Up to 20 MB.",
    photoChoose: "Choose a photo",
    photoDrop: "Drop a photo here",
    photoDropReplace: "Drop to replace",
    photoRequired: "Choose a photo.",
    photoInvalid: "Use a JPEG, PNG, or WebP under 20 MB.",
    photoUploading: "Uploading…",
    photoReplace: "Replace photo",
    photoUploadFailed: "The photo did not upload. Try again.",
    photoDuplicate: "This photo is already in the log.",
    photoSaveAgain: "The photo uploaded. Save the photo again.",
    create: "Create photo",
    save: "Save",
    saving: "Saving…",
    saveFailed: "The photo was not saved.",
  },

  softDelete: {
    trigger: "Hide",
    title: "Hide this photo?",
    body: "It disappears from the public gallery. The record stays and still shows here as Inactive.",
    confirm: "Hide",
    cancel: "Cancel",
    working: "Hiding…",
  },

  statusNote: {
    Active: "This photo is Active. It shows in the public gallery.",
    Deactive: "This photo is Inactive. It is hidden from the public gallery.",
  } satisfies Record<RecordStatus, string>,

  reactivate: {
    trigger: "Reactivate",
    working: "Reactivating…",
  },

  hardDelete: {
    trigger: "Delete",
    title: "Delete this photo permanently?",
    body: "The record and both image files are removed. This cannot be undone.",
    confirm: "Delete",
    cancel: "Cancel",
    working: "Deleting permanently…",
  },
} as const;

export const STATUS_LABELS: Record<RecordStatus, string> = {
  Active: "Active",
  Deactive: "Inactive",
};

export const STATUS_FILTER_LABELS: Record<AdminStatusFilter, string> = {
  all: "All",
  Active: "Active",
  Deactive: "Inactive",
};
