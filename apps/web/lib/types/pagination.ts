export interface PaginationResult {
  total: number;
  limit: number;
  hasMore: boolean;
  nextCursor: string | null;
}

export interface Page<T> {
  items: T[];
  pagination: PaginationResult;
}

export function emptyPage<T>(limit: number): Page<T> {
  return {
    items: [],
    pagination: { total: 0, limit, hasMore: false, nextCursor: null },
  };
}
