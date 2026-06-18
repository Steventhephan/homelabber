"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { saveBuildToken } from "@/hooks/useBuildToken";

export default function NewBuildPage() {
  const router = useRouter();

  useEffect(() => {
    async function create() {
      const res = await fetch("/api/builds", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      if (!res.ok) return;
      const data = await res.json();
      saveBuildToken(data.publicId, data.editToken);
      router.replace(`/builds/${data.publicId}`);
    }
    create();
  }, [router]);

  return (
    <div className="flex items-center justify-center min-h-[60vh] text-muted-foreground text-sm">
      Creating build…
    </div>
  );
}
