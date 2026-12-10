import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { textPartsSchema } from "./assistant-schema";

export const listThreads = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("assistant_threads")
      .select("id,title,updated_at")
      .eq("user_id", context.userId)
      .order("updated_at", { ascending: false });
    if (error) throw new Error("Conversations indisponibles.");
    return data;
  });
export const createThread = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("assistant_threads")
      .insert({ user_id: context.userId })
      .select("id")
      .single();
    if (error) throw new Error("Création impossible.");
    return data;
  });
export const deleteThread = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.string().uuid())
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase
      .from("assistant_threads")
      .delete()
      .eq("id", data)
      .eq("user_id", context.userId);
    if (error) throw new Error("Suppression impossible.");
    return { ok: true };
  });
export const readThread = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.string().uuid())
  .handler(async ({ data: id, context }) => {
    const { data: thread, error } = await context.supabase
      .from("assistant_threads")
      .select("id,title")
      .eq("id", id)
      .eq("user_id", context.userId)
      .maybeSingle();
    if (error || !thread) throw new Error("Conversation introuvable.");
    const result = await context.supabase
      .from("assistant_messages")
      .select("message_id,role,parts")
      .eq("thread_id", id)
      .eq("user_id", context.userId)
      .order("created_at");
    if (result.error) throw new Error("Messages indisponibles.");
    return {
      thread,
      messages: result.data.map((row) => ({
        id: row.message_id,
        role: row.role === "user" ? ("user" as const) : ("assistant" as const),
        parts: textPartsSchema.parse(row.parts),
      })),
    };
  });
