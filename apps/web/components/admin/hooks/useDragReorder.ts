"use client";

import { useState } from "react";

function moveItem<T>(items: T[], from: number, to: number): T[] {
  if (from === to) return items;
  const next = [...items];
  const [moved] = next.splice(from, 1);
  if (moved === undefined) return items;
  next.splice(to, 0, moved);
  return next;
}

export function useDragReorder<T>({
  items,
  onReorder,
  rowSelector,
  enabled = true,
}: {
  items: T[];
  onReorder: (next: T[]) => void;
  rowSelector: string;
  enabled?: boolean;
}) {
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [overIndex, setOverIndex] = useState<number | null>(null);

  const clearDrag = () => {
    setDragIndex(null);
    setOverIndex(null);
  };

  const gripProps = (index: number) => ({
    onDragStart: (event: React.DragEvent) => {
      if (!enabled) return;
      setDragIndex(index);
      const row = (event.target as HTMLElement).closest(rowSelector);
      if (row && event.dataTransfer) {
        event.dataTransfer.setDragImage(row, 0, 0);
        event.dataTransfer.effectAllowed = "move";
      }
    },
  });

  const rowProps = (index: number) => ({
    onDragOver: (event: React.DragEvent) => {
      if (!enabled || dragIndex === null) return;
      event.preventDefault();
      setOverIndex(index);
    },
    onDrop: () => {
      if (!enabled || dragIndex === null) return;
      clearDrag();
      if (dragIndex !== index) onReorder(moveItem(items, dragIndex, index));
    },
    onDragEnd: clearDrag,
  });

  const rowState = (index: number) => ({
    isDragging: dragIndex === index,
    isDragOver:
      overIndex === index && dragIndex !== null && dragIndex !== index,
    /** True when the dragged row comes from above, so it lands below. */
    fromAbove: dragIndex !== null && dragIndex < index,
  });

  return { gripProps, rowProps, rowState };
}
