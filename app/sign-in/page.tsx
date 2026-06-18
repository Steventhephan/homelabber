import type { Metadata } from "next";
import { signIn } from "@/lib/auth";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Sign in" };

export default function SignInPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[50vh] px-4 gap-6">
      <div className="text-center">
        <h1 className="text-2xl font-bold mb-2">Sign in to Homelabber</h1>
        <p className="text-sm text-muted-foreground">Save and manage your homelab builds.</p>
      </div>

      <div className="flex flex-col gap-3 w-full max-w-xs">
        <form
          action={async () => {
            "use server";
            await signIn("google", { redirectTo: "/dashboard" });
          }}
        >
          <button type="submit" className={cn(buttonVariants({ variant: "outline" }), "w-full")}>
            Continue with Google
          </button>
        </form>

        <form
          action={async () => {
            "use server";
            await signIn("github", { redirectTo: "/dashboard" });
          }}
        >
          <button type="submit" className={cn(buttonVariants({ variant: "outline" }), "w-full")}>
            Continue with GitHub
          </button>
        </form>
      </div>
    </div>
  );
}
