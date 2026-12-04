"use client";

import { useMutation } from "@tanstack/react-query";
import { useRefreshAdmin } from "@/components/admin/hooks/useRefreshAdmin";
import { useTRPC } from "@/lib/trpc/client";
import { siteToast } from "@/lib/ui/siteToast";

export function useReactivateShot() {
  const trpc = useTRPC();
  const refresh = useRefreshAdmin("shots");

  return useMutation(
    trpc.shots.reactivate.mutationOptions({
      onSuccess: refresh,
      onError: (error) => siteToast.error(error.message),
    }),
  );
}
