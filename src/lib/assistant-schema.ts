import { z } from "zod";

export const textPartsSchema = z.array(
  z.object({ type: z.literal("text"), text: z.string().max(100000) }),
);
export const askSchema = z.object({
  threadId: z.string().uuid(),
  messages: z
    .array(
      z.object({
        id: z.string().min(1).max(100),
        role: z.enum(["user", "assistant"]),
        parts: textPartsSchema,
      }),
    )
    .min(1)
    .max(500),
});

export function ownsThread(owner: string, caller: string) {
  return owner === caller;
}

export const publicAskSchema = z.object({
  messages: z
    .array(
      z.object({
        id: z.string().min(1).max(100),
        role: z.enum(["user", "assistant"]),
        parts: z.array(z.object({ type: z.literal("text"), text: z.string().max(4000) })).max(5),
      }),
    )
    .min(1)
    .max(20),
});
