"use client";

import { useMutation } from "@tanstack/react-query";
import { useRefreshShots } from "@/components/shot-admin/use-refresh-shots";
import { useTRPC } from "@/lib/trpc/client";
import { siteToast } from "@/lib/ui/siteToast";

export function useReactivateShot() {
  const trpc = useTRPC();
  const refresh = useRefreshShots();

  return useMutation(
    trpc.shots.reactivate.mutationOptions({
      onSuccess: refresh,
      onError: (error) => siteToast.error(error.message),
    }),
  );
}
