"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

// ➕ Criar cliente
export async function createClientAction(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "Não autenticado" };

  const nameValue = formData.get("name");
  const name = typeof nameValue === "string" ? nameValue.trim() : "";
  const phoneValue = formData.get("phone");
  const phone =
    typeof phoneValue === "string" ? phoneValue.replace(/\D/g, "") : "";

  if (name.length < 3) {
    return { error: "O nome deve ter pelo menos 3 caracteres." };
  }

  const { error } = await supabase.from("clients").insert({
    name,
    phone,
    user_id: user.id,
  });

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/clients");
  revalidatePath("/appointments");
  return { success: true };
}

// ❌ Deletar cliente
export async function deleteClientAction(id: string) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { error: "Não autenticado" };

  const { count, error: countError } = await supabase
    .from("appointments")
    .select("id", { count: "exact", head: true })
    .eq("client_id", id)
    .eq("user_id", user.id)
    .eq("status", "completed");

  if (countError) {
    return { error: countError.message };
  }

  if (count && count > 0) {
    return {
      error:
        "Este cliente tem atendimentos concluídos (histórico financeiro) e não pode ser removido.",
    };
  }

  const { error } = await supabase
    .from("clients")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/clients");
  revalidatePath("/appointments");
  return { success: true };
}
