"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

function slugify(text: string) {
  const slug = text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40)
    .replace(/-+$/g, "");

  return slug || "clinica";
}

async function findClinic(userId: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("clinics")
    .select("id, name, slug, open_time, close_time, work_days, slot_minutes")
    .eq("user_id", userId)
    .maybeSingle();

  return data
    ? {
        ...data,
        open_time: data.open_time?.slice(0, 5) ?? "",
        close_time: data.close_time?.slice(0, 5) ?? "",
      }
    : null;
}

function randomSuffix() {
  const chars = "abcdefghijklmnopqrstuvwxyz0123456789";
  return Array.from({ length: 4 }, () =>
    chars[Math.floor(Math.random() * chars.length)]
  ).join("");
}

export async function ensureClinic() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  const { data: existing } = await supabase
    .from("clinics")
    .select("id, name, slug, open_time, close_time, work_days, slot_minutes")
    .eq("user_id", user.id)
    .maybeSingle();

  if (existing) {
    return {
      ...existing,
      open_time: existing.open_time?.slice(0, 5) ?? "",
      close_time: existing.close_time?.slice(0, 5) ?? "",
    };
  }

  const metadataName =
    typeof user.user_metadata?.clinic_name === "string"
      ? user.user_metadata.clinic_name.trim()
      : "";
  const emailName = user.email?.split("@")[0]?.trim() ?? "";
  const name = metadataName || emailName || "Minha Clínica";
  const slug = slugify(name);

  for (let attempt = 0; attempt <= 5; attempt += 1) {
    const candidateSlug = attempt === 0 ? slug : `${slug}-${randomSuffix()}`;
    const { data, error } = await supabase
      .from("clinics")
      .insert({ user_id: user.id, name, slug: candidateSlug })
      .select("id, name, slug, open_time, close_time, work_days, slot_minutes")
      .single();

    if (!error && data) {
      return {
        ...data,
        open_time: data.open_time?.slice(0, 5) ?? "",
        close_time: data.close_time?.slice(0, 5) ?? "",
      };
    }

    if (error?.code !== "23505") {
      return null;
    }

    const racedClinic = await findClinic(user.id);
    if (racedClinic) {
      return racedClinic;
    }
  }

  return null;
}

export async function updateClinicAction(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Usuário não autenticado." };
  }

  const name = String(formData.get("name") ?? "").trim();
  if (name.length < 3 || name.length > 60) {
    return { error: "Nome deve ter entre 3 e 60 caracteres." };
  }

  const slug = slugify(String(formData.get("slug") ?? ""));
  if (slug.length < 3 || slug.length > 40) {
    return { error: "Endereço deve ter entre 3 e 40 caracteres." };
  }

  const { error } = await supabase
    .from("clinics")
    .update({ name, slug })
    .eq("user_id", user.id);

  if (error?.code === "23505") {
    return { error: "Este endereço já está em uso. Escolha outro." };
  }

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/", "layout");
  return { success: true, slug };
}

export async function updateClinicHoursAction(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Usuário não autenticado." };
  }

  const open_time = String(formData.get("open_time") ?? "");
  const close_time = String(formData.get("close_time") ?? "");
  const timePattern = /^(?:[01]\d|2[0-3]):[0-5]\d$/;

  if (!timePattern.test(open_time)) {
    return { error: "Informe um horário de abertura válido no formato HH:MM." };
  }

  if (!timePattern.test(close_time)) {
    return { error: "Informe um horário de fechamento válido no formato HH:MM." };
  }

  if (close_time <= open_time) {
    return { error: "O fechamento deve ser depois da abertura." };
  }

  const slot_minutes = Number(formData.get("slot_minutes"));
  if (![15, 30, 60].includes(slot_minutes)) {
    return { error: "O intervalo entre horários deve ser 15, 30 ou 60 minutos." };
  }

  const rawWorkDays = formData.getAll("work_days");
  if (rawWorkDays.length === 0) {
    return { error: "Selecione pelo menos um dia de funcionamento." };
  }

  const work_days = rawWorkDays.map((day) =>
    typeof day === "string" && /^\d+$/.test(day) ? Number(day) : Number.NaN
  );
  if (work_days.some((day) => !Number.isInteger(day) || day < 0 || day > 6)) {
    return { error: "Cada dia de funcionamento deve estar entre domingo (0) e sábado (6)." };
  }

  const { error } = await supabase
    .from("clinics")
    .update({ open_time, close_time, slot_minutes, work_days })
    .eq("user_id", user.id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/settings");
  return { success: true };
}
