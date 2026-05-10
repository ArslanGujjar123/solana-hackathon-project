"use client";

import { useEffect, useState } from "react";
import {
  ChevronRight,
  Filter,
  Search,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { apiFetch } from "@/lib/api/client";

// ---------------------------------------------------------------------------
// Types matching the Rust backend's User model
// ---------------------------------------------------------------------------

interface BackendUser {
  id: string;
  wallet_address: string;
  email: string | null;
  signup_bonus_granted: boolean;
  created_at: string;
  updated_at: string;
}

interface UsersResponse {
  users: BackendUser[];
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export default function AdminUsersPage() {
  const [users, setUsers] = useState<BackendUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  const load = async (q?: string) => {
    setLoading(true);
    setError(null);
    try {
      const path = q
        ? `/api/admin/users?search=${encodeURIComponent(q)}`
        : "/api/admin/users";
      // Admin users endpoint — falls back gracefully if not implemented yet
      const data = await apiFetch<UsersResponse>(path);
      setUsers(data.users ?? []);
    } catch (err) {
      // If the admin endpoint doesn't exist yet, show a friendly message
      setError(
        err instanceof Error
          ? err.message
          : "Failed to load users. Admin API may not be available yet."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    load(search);
  };

  const shortWallet = (addr: string) =>
    `${addr.slice(0, 6)}…${addr.slice(-4)}`;

  return (
    <main className="flex-1 overflow-y-auto">
      <div className="space-y-6">
        <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span>Admin</span>
            <ChevronRight className="size-4 text-muted-foreground/70" />
            <span className="font-medium text-foreground">Users</span>
          </div>
        </section>

        <section className="space-y-2">
          <h1 className="text-3xl font-black tracking-tight text-foreground">
            User Management
          </h1>
          <p className="text-sm text-muted-foreground">
            All registered wallets on the NextQ platform.
          </p>
        </section>

        {error && (
          <div className="rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
            {error}
          </div>
        )}

        <section className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
          {/* Search bar */}
          <form
            onSubmit={handleSearch}
            className="flex flex-wrap items-center justify-between gap-4 border-b border-border bg-muted/50 p-4"
          >
            <div className="relative flex-1 min-w-[240px] max-w-md">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search by wallet address or email…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-lg border border-border bg-background py-2 pl-10 pr-4 text-sm text-foreground focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </div>
            <button
              type="submit"
              className="flex items-center gap-2 rounded-lg border border-border bg-card px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
            >
              <Filter className="size-4" />
              Search
            </button>
          </form>

          {loading ? (
            <p className="px-6 py-8 text-sm text-muted-foreground">Loading…</p>
          ) : users.length === 0 ? (
            <p className="px-6 py-8 text-sm text-muted-foreground">
              No users found.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="bg-muted/50 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    <th className="px-6 py-4">Wallet</th>
                    <th className="px-6 py-4">Email</th>
                    <th className="px-6 py-4">Bonus</th>
                    <th className="px-6 py-4">Joined</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {users.map((user) => (
                    <tr
                      key={user.id}
                      className="transition-colors hover:bg-muted/40"
                    >
                      <td className="px-6 py-4">
                        <span className="font-mono text-xs text-foreground">
                          {shortWallet(user.wallet_address)}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-muted-foreground">
                        {user.email ?? "—"}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={cn(
                            "rounded-full px-2.5 py-1 text-xs font-bold",
                            user.signup_bonus_granted
                              ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                              : "bg-muted text-muted-foreground"
                          )}
                        >
                          {user.signup_bonus_granted ? "Granted" : "Pending"}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-muted-foreground">
                        {new Date(user.created_at).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
