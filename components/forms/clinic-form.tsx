"use client";

import { updateClinicAction } from "@/lib/actions/clinic";
import { useState } from "react";
import { toast } from "sonner";

export default function ClinicForm({
  clinic,
}: {
  clinic: { name: string; slug: string };
}) {
  const [name, setName] = useState(clinic.name);
  const [slug, setSlug] = useState(clinic.slug);
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalizedSlug = slug.trim().toLowerCase();
    if (
      normalizedSlug !== clinic.slug.trim().toLowerCase() &&
      !window.confirm(
        "Alterar o endereço invalida o link antigo. Links já enviados aos seus clientes deixarão de funcionar. Deseja continuar?"
      )
    ) {
      return;
    }

    setLoading(true);

    const formData = new FormData();
    formData.set("name", name);
    formData.set("slug", slug);

    try {
      const result = await updateClinicAction(formData);
      if ("error" in result) {
        toast.error(result.error);
        return;
      }

      toast.success("Dados salvos!");
      setSlug(result.slug);
    } catch {
      toast.error("Não foi possível salvar os dados da clínica.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-bold text-slate-700 mb-1">Nome da clínica</label>
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          type="text"
          className="w-full border-2 border-slate-100 rounded-xl p-3 text-slate-900 font-medium placeholder:text-slate-400 focus:outline-none focus:border-slate-900 transition-all"
        />
      </div>

      <div>
        <label className="block text-sm font-bold text-slate-700 mb-1">Endereço do seu link</label>
        <div className="flex items-center border-2 border-slate-100 rounded-xl focus-within:border-slate-900 transition-all">
          <span className="pl-3 text-slate-500 font-medium">/c/</span>
          <input
            value={slug}
            onChange={(event) => setSlug(event.target.value)}
            type="text"
            className="w-full rounded-xl p-3 text-slate-900 font-medium placeholder:text-slate-400 focus:outline-none"
          />
        </div>
        <p className="text-xs text-slate-500 mt-1">Alterar o endereço invalida o link antigo.</p>
      </div>

      <button
        type="submit"
        disabled={loading}
        className={`font-black px-6 py-3 rounded-xl transition-all shadow-lg active:scale-95 ${
          loading ? "bg-slate-400 cursor-not-allowed text-white" : "bg-slate-900 hover:bg-black text-white"
        }`}
      >
        {loading ? "Salvando..." : "Salvar"}
      </button>
    </form>
  );
}
