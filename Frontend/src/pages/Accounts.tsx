import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { PlusIcon } from "lucide-react";           // ← RefreshCwIcon removed
import { PLATFORMS } from "../assets/assets";
import AccountList from "../components/AccountList";
import PlatfromPickerModal from "../components/PlatfromPickerModal";
import {
  useAccounts,
  useConnectAccount,
  useDisconnectAccount,
} from "../features/accounts/hooks";                // ← useSyncAccounts removed
import { oauthChannel } from "../lib/oauthChannel";

const Accounts = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const queryClient = useQueryClient();
  const [showPlatformPicker, setShowPlatformPicker] = useState(false);

  const { data: accounts = [], isLoading, isError } = useAccounts();
  const {
    mutate: connect,
    isPending: isConnecting,
    variables: connectingPlatform,
  } = useConnectAccount();
  const { mutate: disconnect } = useDisconnectAccount();

  // ❌ Remove: const { mutate: sync, isPending: isSyncing } = useSyncAccounts();

  const connectedIds = accounts
  .filter((a) => a.status === "connected" || a.status === undefined)
  .map((a) => a.platform);

  /* Effect A: OAuth return */
  useEffect(() => {
    const success = searchParams.get("success");
    const err = searchParams.get("error");
    if (!success && !err) return;

    queryClient.invalidateQueries({ queryKey: ["accounts"] });
    queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    oauthChannel?.postMessage({ type: "accounts:refresh" });

    searchParams.delete("success");
    searchParams.delete("error");
    searchParams.delete("platform");
    setSearchParams(searchParams, { replace: true });

    if (window.opener && !window.opener.closed) {
      setTimeout(() => window.close(), 800);
    }
  }, [searchParams, setSearchParams, queryClient]);

  /* Effect B: cross-tab refresh */
  useEffect(() => {
    const channel = oauthChannel;
    if (!channel) return;

    const handler = (event: MessageEvent) => {
      if (event.data?.type === "accounts:refresh") {
        queryClient.invalidateQueries({ queryKey: ["accounts"] });
        queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      }
    };

    channel.addEventListener("message", handler);
    return () => channel.removeEventListener("message", handler);
  }, [queryClient]);

  const handleConnect = (platformId: string) => connect(platformId);
  const handleDisconnect = (accountId: string) => disconnect(accountId);

  return (
    <div className="space-y-8 max-w-4xl">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-sm">
        <div>
          <h2 className="text-xl text-slate-900">Connected Accounts</h2>
          <p className="text-slate-500 text-sm mt-0.5">
            {accounts.length} of {PLATFORMS.length} platforms connected
          </p>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          {/* ❌ Removed Sync button */}
          <button
            onClick={() => setShowPlatformPicker(true)}
            className="flex items-center gap-2 px-5 py-2.5 bg-red-500 hover:bg-red-600 text-white rounded-full font-medium transition-all flex-1 sm:flex-initial justify-center"
          >
            <PlusIcon className="size-4" />
            Connect Account
          </button>
        </div>
      </div>

      {showPlatformPicker && (
        <PlatfromPickerModal
          connectedIds={connectedIds}
          connecting={isConnecting ? connectingPlatform ?? null : null}
          onClose={() => setShowPlatformPicker(false)}
          onConnect={handleConnect}
        />
      )}

      {isLoading && (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-16 bg-white border border-slate-200 rounded-2xl animate-pulse"
            />
          ))}
        </div>
      )}

      {isError && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 text-center">
          <p className="text-sm text-red-600 mb-3">Failed to load accounts.</p>
          <button
            onClick={() =>
              queryClient.invalidateQueries({ queryKey: ["accounts"] })
            }
            className="px-4 py-2 rounded-full bg-red-500 text-white text-sm"
          >
            Retry
          </button>
        </div>
      )}

      {!isLoading && !isError && (
        <AccountList accounts={accounts} onDisconnect={handleDisconnect} />
      )}
    </div>
  );
};

export default Accounts;