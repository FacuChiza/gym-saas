"use server";

import { revalidatePath } from "next/cache";
import { notFound } from "next/navigation";
import { getUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export async function setGymSuspended(gymId: string, suspended: boolean) {
  if (!(await getUser())) notFound();
  const supabase = await createClient();
  await supabase.rpc("admin_set_gym_suspended", {
    p_gym_id: gymId,
    p_suspended: suspended,
  });
  revalidatePath("/admin");
}
