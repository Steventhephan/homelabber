import Link from "next/link";
import { auth, signOut } from "@/lib/auth";

export async function HeaderAuth() {
  const session = await auth();

  if (session?.user) {
    return (
      <>
        <Link href="/dashboard" className="hover:text-foreground transition-colors">
          Dashboard
        </Link>
        <form
          action={async () => {
            "use server";
            await signOut({ redirectTo: "/" });
          }}
        >
          <button
            type="submit"
            className="hover:text-foreground transition-colors text-muted-foreground text-sm"
          >
            Sign out
          </button>
        </form>
      </>
    );
  }

  return (
    <Link href="/sign-in" className="hover:text-foreground transition-colors">
      Sign in
    </Link>
  );
}
