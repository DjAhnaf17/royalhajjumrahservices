import { createSupabaseServerClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
export async function GET(req: Request) {
  const code = new URL(req.url).searchParams.get("code");
  const client = await createSupabaseServerClient();
  if (code && client && !(await client.auth.exchangeCodeForSession(code)).error)
    redirect("/password");
  redirect("/password/request?expired=1");
}
