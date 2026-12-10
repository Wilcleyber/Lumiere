"use server";

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export async function signUp(formData: FormData) {
  const supabase = createClient();

  const email = formData.get("email") as string;
  const password = formData.get("password") as string;
  const clinic_name = formData.get("clinic_name") as string;

  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { clinic_name },
    },
  });

  if (error) {
    return { error: error.message };
  }

  return redirect("/dashboard");
}

export async function signIn(formData: FormData) {
  const supabase = createClient();

  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    return { error: error.message };
  }

  return redirect("/dashboard");
}

export async function signOut() {
  const supabase = createClient();
  await supabase.auth.signOut();

  return redirect("/login");
}
