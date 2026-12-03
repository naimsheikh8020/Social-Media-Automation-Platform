// src/components/AccountList.tsx
import {
  AlertCircleIcon,
  CheckCircleIcon,
  PlusIcon,
  UnplugIcon,
} from "lucide-react";
import { PLATFORMS } from "../assets/assets";
import type { ConnectedAccount } from "../features/accounts/api";

interface AccountListProps {
  accounts: ConnectedAccount[];
  onDisconnect: (accountId: string) => void;   // ✅ void, not Promise<void>
}

const AccountList = ({ accounts, onDisconnect }: AccountListProps) => {
  const handleDisconnect = (accountId: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to disconnect this account?"
    );
    if (!confirmed) return;
    onDisconnect(accountId);
  };

  if (accounts.length === 0) {
    return (
      <div className="bg-white rounded-2xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center py-20 px-6">
        <div className="size-14 bg-slate-50 rounded-2xl flex items-center justify-center mb-4 border border-slate-100">
          <PlusIcon className="size-6 text-slate-400" />
        </div>
        <p className="text-slate-700 text-lg font-medium">No Accounts Connected</p>
        <p className="text-sm text-slate-400 mt-1 max-w-xs text-center">
          Connect your first social platform to start scheduling and automating
          your content.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
      {accounts.map((account) => {
        const meta = PLATFORMS.find((p) => p.id === account.platform);
        if (!meta) return null;

        // Normalize the display label across different backend field names
        const label =
          account.handle ??
          account.username ??
          account.displayName ??
          "Unnamed account";

        const isConnected = account.status === "connected" || !account.status;

        return (
          <div
            key={account._id}
            className="bg-white border border-slate-200 rounded-2xl p-5 hover:border-slate-300 hover:shadow-md hover:shadow-slate-200/50 transition-all duration-300"
          >
            {/* Account Information */}
            <div className="flex items-center gap-3">
              <div className="size-12 shrink-0 bg-slate-50 border border-slate-100 rounded-xl flex items-center justify-center">
                <meta.icon className="size-6 text-slate-600" />
              </div>

              <div className="flex-1 min-w-0">
                <h3
                  className="text-sm font-semibold text-slate-800 truncate"
                  title={label}
                >
                  {label}
                </h3>
                <p className="text-xs text-slate-400 mt-1">{meta.name}</p>
              </div>

              <button
                type="button"
                onClick={() => handleDisconnect(account._id)}
                title="Disconnect account"
                aria-label={`Disconnect ${label}`}
                className="size-9 shrink-0 flex items-center justify-center rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors"
              >
                <UnplugIcon className="size-4" />
              </button>
            </div>

            <div className="border-t border-slate-100 my-4" />

            <div className="flex items-center justify-between gap-2">
              <div
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${
                  isConnected
                    ? "bg-emerald-50 text-emerald-600"
                    : "bg-amber-50 text-amber-600"
                }`}
              >
                {isConnected ? (
                  <CheckCircleIcon className="size-3.5" />
                ) : (
                  <AlertCircleIcon className="size-3.5" />
                )}
                {isConnected ? "Connected" : "Disconnected"}
              </div>

              <span className="text-[11px] text-slate-400">
                {isConnected ? "Active account" : "Needs attention"}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default AccountList;