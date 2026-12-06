"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

function one<T>(value: T | T[] | null | undefined): T | undefined {
  return Array.isArray(value) ? value[0] : (value ?? undefined);
}

// ➕ Criar agendamento
export async function createAppointmentAction(formData: FormData) {
  const supabase = createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Não autenticado" };

  const client_id = formData.get("client_id") as string;
  const service_id = formData.get("service_id") as string;
  const dateInput = formData.get("date") as string;
  const notes = formData.get("notes") as string;
  const force = formData.get("force");
  const parsedDate = new Date(dateInput);
  if (Number.isNaN(parsedDate.getTime())) return { error: "Data inválida." };
  const dateISO = parsedDate.toISOString();

  const { data: clientData, error: clientError } = await supabase
    .from("clients")
    .select("id")
    .eq("id", client_id)
    .eq("user_id", user.id)
    .single();

  if (clientError || !clientData) {
    return { error: "Cliente não encontrado." };
  }

  // Buscar preço e duração atuais do serviço
  const { data: serviceData, error: serviceError } = await supabase
    .from("services")
    .select("price, duration")
    .eq("id", service_id)
    .eq("user_id", user.id)
    .single();

  if (serviceError || !serviceData) {
    return { error: "Serviço não encontrado ou removido." };
  }

  if (force !== "true") {
    const newStart = parsedDate.getTime();
    const newEnd = newStart + (serviceData.duration ?? 0) * 60_000;
    const { data: nearbyAppointments, error: appointmentsError } = await supabase
      .from("appointments")
      .select("date, clients(name), services(name, duration)")
      .eq("user_id", user.id)
      .eq("status", "pending")
      .gte("date", new Date(newStart - 24 * 60 * 60 * 1000).toISOString())
      .lte("date", new Date(newStart + 24 * 60 * 60 * 1000).toISOString());

    if (appointmentsError) return { error: appointmentsError.message };

    for (const appointment of nearbyAppointments ?? []) {
      const existingStart = new Date(appointment.date).getTime();
      const service = one(appointment.services);
      const client = one(appointment.clients);
      const existingEnd =
        existingStart + (service?.duration ?? 0) * 60_000;

      if (newStart < existingEnd && existingStart < newEnd) {
        const clientName = client?.name ?? "Cliente";
        const serviceName = service?.name ?? "Serviço";
        const timeOptions: Intl.DateTimeFormatOptions = {
          hour: "2-digit",
          minute: "2-digit",
          timeZone: "UTC",
        };
        const occupiedStart = new Date(existingStart).toLocaleTimeString(
          "pt-BR",
          timeOptions
        );
        const occupiedEnd = new Date(existingEnd).toLocaleTimeString(
          "pt-BR",
          timeOptions
        );

        return {
          conflict: true,
          message: `${clientName} — ${serviceName} ocupa ${occupiedStart} até ${occupiedEnd}.`,
        };
      }
    }
  }

  const { error } = await supabase.from("appointments").insert({
    client_id,
    service_id,
    price_at_time: serviceData.price, 
    date: dateISO,
    notes,
    user_id: user.id,
    status: "pending",
  });

  if (error) {
    if (error.code === "23505") {
      return {
        error:
          "Já existe um agendamento neste horário exato. Use outro minuto (ex.: 12:05).",
      };
    }
    return { error: error.message };
  }

  revalidatePath("/appointments");
  revalidatePath("/dashboard");
  revalidatePath("/finances");
  return { success: true };
}

// ✅ Concluir agendamento (Com lógica financeira)
export async function completeAppointmentAction(
  id: string,
  final_price: number,
  completion_notes: string
) {
  const supabase = createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Não autenticado" };
  if (!Number.isFinite(final_price) || final_price < 0) {
    return { error: "O valor final deve ser um número válido maior ou igual a zero." };
  }

  const { error } = await supabase
    .from("appointments")
    .update({
      final_price,
      completion_notes,
      completed_at: new Date().toISOString(),
      status: "completed",
    })
    .eq("id", id)
    .eq("user_id", user.id)
    .eq("status", "pending");

  if (error) return { error: error.message };

  revalidatePath("/appointments");
  revalidatePath("/dashboard");
  revalidatePath("/finances");
  return { success: true };
}

// ❌ Deletar agendamento
export async function deleteAppointmentAction(id: string) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return { error: "Não autenticado" };

  const { error } = await supabase
    .from("appointments")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) return { error: error.message };

  revalidatePath("/appointments");
  revalidatePath("/dashboard");
  revalidatePath("/finances");
  return { success: true };
}

// 🔄 Atualizar status (Geral)
export async function updateAppointmentStatus(id: string, status: string) {
  const supabase = createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Não autenticado" };
  if (status !== "pending" && status !== "canceled") {
    return { error: "Status inválido." };
  }

  const { error } = await supabase
    .from("appointments")
    .update({ status })
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) return { error: error.message };

  revalidatePath("/appointments");
  revalidatePath("/dashboard");
  revalidatePath("/finances");
  return { success: true };
}
