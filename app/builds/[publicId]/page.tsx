import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { auth } from "@/lib/auth";
import { getBuild } from "@/lib/services/builds";
import { BuilderClient } from "@/components/BuilderClient";

type PageProps = { params: Promise<{ publicId: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { publicId } = await params;
  const build = await getBuild(publicId);
  if (!build) return {};

  const itemLabel =
    build.summary.itemCount === 1 ? "1 part" : `${build.summary.itemCount} parts`;
  const costLabel =
    build.summary.totalCost != null
      ? new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(
          build.summary.totalCost,
        )
      : "Price varies";
  const description = `${itemLabel} · ${costLabel}`;

  return {
    title: build.title,
    description,
    openGraph: {
      title: build.title,
      description,
      type: "website",
    },
    twitter: {
      card: "summary",
      title: build.title,
      description,
    },
  };
}

export default async function BuildPage({ params }: PageProps) {
  const [{ publicId }, session] = await Promise.all([params, auth()]);
  const build = await getBuild(publicId);
  if (!build) notFound();

  return (
    <BuilderClient
      initialBuild={build}
      publicId={publicId}
      userId={session?.user?.id ?? null}
    />
  );
}
