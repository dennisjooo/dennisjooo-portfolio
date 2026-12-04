import { useState, useEffect } from "react";
import { useDragReorder } from "@/components/admin/hooks/useDragReorder";

function isSameRows<T>(prev: T[], next: T[]) {
  return prev.length === next.length && prev.every((row, i) => row === next[i]);
}

export function useAdminTableReorder<T>(
  data: T[],
  enabled: boolean,
  onReorder?: (rows: T[]) => void | Promise<void>,
) {
  const [rows, setRows] = useState<T[]>(data);

  useEffect(() => {
    setRows((prev) => (isSameRows(prev, data) ? prev : data));
  }, [data]);

  const drag = useDragReorder({
    items: rows,
    enabled,
    rowSelector: "tr, [data-card]",
    onReorder: (next) => {
      setRows(next);
      void onReorder?.(next);
    },
  });

  return { rows, drag };
}
