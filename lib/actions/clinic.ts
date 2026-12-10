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
  const supabase = createClient();
  const { data } = await supabase
    .from("clinics")
    .select("id, name, slug")
    .eq("user_id", userId)
    .maybeSingle();

  return data;
}

function randomSuffix() {
  const chars = "abcdefghijklmnopqrstuvwxyz0123456789";
  return Array.from({ length: 4 }, () =>
    chars[Math.floor(Math.random() * chars.length)]
  ).join("");
}

export async function ensureClinic() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  const { data: existing } = await supabase
    .from("clinics")
    .select("id, name, slug")
    .eq("user_id", user.id)
    .maybeSingle();

  if (existing) {
    return existing;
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
      .select("id, name, slug")
      .single();

    if (!error && data) {
      return data;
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
  const supabase = createClient();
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
