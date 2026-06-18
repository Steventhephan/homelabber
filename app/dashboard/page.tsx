import { redirect } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { auth } from "@/lib/auth";
import { getUserBuilds } from "@/lib/services/users";
import { buttonVariants } from "@/components/ui/button";
import { ClaimBuildsClient } from "@/components/ClaimBuildsClient";

export const metadata: Metadata = { title: "My builds" };

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/sign-in");

  const builds = await getUserBuilds(session.user.id);

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold">My builds</h1>
          {session.user.name && (
            <p className="text-sm text-muted-foreground mt-0.5">{session.user.name}</p>
          )}
        </div>
        <Link href="/builds/new" className={buttonVariants({ size: "sm" })}>
          + New build
        </Link>
      </div>

      <ClaimBuildsClient />

      {builds.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border py-16 text-center text-muted-foreground">
          <p className="mb-3">No builds yet.</p>
          <Link href="/builds/new" className={buttonVariants({ size: "sm" })}>
            Start your first build
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {builds.map((build) => (
            <Link
              key={build.publicId}
              href={`/builds/${build.publicId}`}
              className="block rounded-xl border border-border px-4 py-3 hover:bg-muted transition-colors"
            >
              <div className="flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="font-medium truncate">{build.title}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {build.itemCount} {build.itemCount === 1 ? "item" : "items"} ·{" "}
                    updated {new Date(build.updatedAt).toLocaleDateString()}
                    {build.forkedFromId && " · forked"}
                  </p>
                </div>
                <span className="text-muted-foreground shrink-0">→</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
