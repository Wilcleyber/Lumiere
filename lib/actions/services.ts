"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function createServiceAction(formData: FormData) {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Não autenticado" };

  const nameValue = formData.get("name");
  const name = typeof nameValue === "string" ? nameValue.trim() : "";
  const description = formData.get("description") as string;
  const price = Number(formData.get("price"));
  const duration = Number(formData.get("duration"));

  if (name.length < 3) {
    return { error: "O nome deve ter pelo menos 3 caracteres." };
  }
  if (!Number.isFinite(price) || price < 0) {
    return { error: "O preço deve ser um número válido maior ou igual a zero." };
  }
  if (!Number.isInteger(duration) || duration < 1) {
    return { error: "A duração deve ser um número inteiro maior que zero." };
  }

  const { error } = await supabase.from("services").insert({
    name,
    description,
    price,
    duration,
    user_id: user.id,
  });

  if (error) return { error: error.message };

  revalidatePath("/services");
  revalidatePath("/appointments");
  return { success: true };
}

export async function deleteServiceAction(id: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Não autenticado" };

  const { error } = await supabase
    .from("services")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);
  if (error) {
    if (error.code === "23503") {
      return { error: "Este serviço já tem agendamentos e não pode ser excluído." };
    }
    return { error: error.message };
  }

  revalidatePath("/services");
  revalidatePath("/appointments");
  return { success: true };
}
