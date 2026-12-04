export const RECORD_STATUSES = ["Active", "Deactive"] as const;
export type RecordStatus = (typeof RECORD_STATUSES)[number];
