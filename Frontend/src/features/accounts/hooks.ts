import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { accountsApi, type ConnectedAccount } from "./api";

export function useAccounts() {
  return useQuery<ConnectedAccount[]>({
    queryKey: ["accounts"],
    queryFn: () => accountsApi.list().then((res) => res.data.data.accounts),
    staleTime: 30 * 1000,
    refetchOnWindowFocus: true,
  });
}

export function useConnectAccount() {
  return useMutation({
    mutationFn: (platform: string) =>
      accountsApi.connect(platform).then((res) => {
        const url = (res.data as any).url ?? (res.data as any).data?.url;
        if (!url) throw new Error("No OAuth URL returned from server");
        return url;
      }),
    onSuccess: (url) => {
      const popup = window.open(
        url,
        "_blank",
        "noopener,noreferrer,width=520,height=720"
      );
      if (!popup) window.location.href = url;
    },
  });
}

export function useDisconnectAccount() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (accountId: string) => accountsApi.disconnect(accountId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["accounts"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

// ❌ useSyncAccounts is deleted — not needed anymore