// /lib/validators/client.ts
import { z } from "zod";

export const clientSchema = z.object({
  name: z
    .string()
    .min(3, "Nome deve ter pelo menos 3 caracteres"),

  phone: z
    .string()
    .optional()
    .or(z.literal(""))
    .refine(
      (phone) => {
        if (!phone) return true;
        const digits = phone.replace(/\D/g, "").length;
        return digits === 10 || digits === 11;
      },
      "Telefone inválido. Use DDD + número."
    ),
});
