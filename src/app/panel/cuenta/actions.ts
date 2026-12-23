"use server";

import { z } from "zod";
import { getSession } from "@/lib/auth";
import { pushConfigured, sendPush } from "@/lib/push";
import { createClient } from "@/lib/supabase/server";

const subscriptionSchema = z.object({
  endpoint: z.url().max(1000),
  keys: z.object({ p256dh: z.string().max(200), auth: z.string().max(100) }),
});

export async function savePushSubscription(raw: unknown) {
  const session = await getSession();
  const parsed = subscriptionSchema.safeParse(raw);
  if (!parsed.success) return { error: "Suscripción inválida" };
  const supabase = await createClient();
  const { error } = await supabase.from("push_subscriptions").upsert(
    {
      user_id: session.userId,
      gym_id: session.gym.id,
      endpoint: parsed.data.endpoint,
      p256dh: parsed.data.keys.p256dh,
      auth: parsed.data.keys.auth,
    },
    { onConflict: "endpoint" },
  );
  if (error) return { error: "No pudimos activar los avisos" };
  if (pushConfigured()) {
    await sendPush(
      [
        {
          endpoint: parsed.data.endpoint,
          p256dh: parsed.data.keys.p256dh,
          auth: parsed.data.keys.auth,
        },
      ],
      {
        title: session.gym.name,
        body: "Listo, te vamos a avisar antes de que venza tu cuota.",
      },
    );
  }
  return { ok: true };
}

export async function deletePushSubscription(endpoint: string) {
  await getSession();
  const supabase = await createClient();
  await supabase.from("push_subscriptions").delete().eq("endpoint", endpoint);
  return { ok: true };
}
