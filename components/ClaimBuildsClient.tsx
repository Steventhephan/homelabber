"use client";

import { useEffect, useState } from "react";

type PendingBuild = { publicId: string; editToken: string };

export function ClaimBuildsClient() {
  const [pending, setPending] = useState<PendingBuild[]>([]);
  const [claiming, setClaiming] = useState(false);

  useEffect(() => {
    const found: PendingBuild[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key?.startsWith("homelabber:editToken:")) continue;
      const publicId = key.slice("homelabber:editToken:".length);
      const editToken = localStorage.getItem(key);
      if (editToken) found.push({ publicId, editToken });
    }
    setPending(found);
  }, []);

  async function handleClaimAll() {
    setClaiming(true);
    await Promise.all(
      pending.map(({ publicId, editToken }) =>
        fetch("/api/me/builds/claim", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ publicId, editToken }),
        }),
      ),
    );
    window.location.reload();
  }

  if (pending.length === 0) return null;

  return (
    <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 px-4 py-3 mb-6">
      <p className="text-sm font-medium">
        {pending.length === 1
          ? "You have 1 anonymous build on this device."
          : `You have ${pending.length} anonymous builds on this device.`}
      </p>
      <p className="text-xs text-muted-foreground mt-0.5 mb-3">
        Save {pending.length === 1 ? "it" : "them"} to your account to access from anywhere.
      </p>
      <button
        onClick={handleClaimAll}
        disabled={claiming}
        className="text-sm font-medium text-amber-600 hover:text-amber-500 transition-colors disabled:opacity-50"
      >
        {claiming
          ? "Saving…"
          : pending.length === 1
            ? "Save this build to my account →"
            : `Save all ${pending.length} builds to my account →`}
      </button>
    </div>
  );
}
