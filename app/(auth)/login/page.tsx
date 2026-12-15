"use client";

import { signIn } from "@/lib/actions/auth";
import { toast } from "sonner";

export default function LoginPage() {
  async function handleSignIn(formData: FormData) {
    const result = await signIn(formData);

    if (result?.error) {
      toast.error("E-mail ou senha incorretos.");
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden">
        
        {/* HEADER */}
        <div className="bg-slate-900 p-8 text-center">
          <h1 className="text-4xl font-black text-white tracking-tighter italic">
            Lumière
          </h1>
          <p className="text-slate-400 text-sm mt-2 font-medium">
            Gestão Inteligente para Clínicas de Estética
          </p>
        </div>

        <div className="p-8 space-y-6">
          <form action={handleSignIn} className="space-y-4">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">
                E-mail Profissional
              </label>
              <input
                name="email"
                type="email"
                required
                placeholder="exemplo@clinica.com"
                className="w-full border-2 border-slate-100 rounded-xl p-3 text-slate-900 font-medium placeholder:text-slate-400 focus:border-slate-900 focus:outline-none transition-all"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">
                Senha de Acesso
              </label>
              <input
                name="password"
                type="password"
                required
                placeholder="••••••••"
                className="w-full border-2 border-slate-100 rounded-xl p-3 text-slate-900 font-medium placeholder:text-slate-400 focus:border-slate-900 focus:outline-none transition-all"
              />
            </div>

            <button className="w-full bg-slate-900 hover:bg-black text-white font-black py-4 rounded-xl transition-all shadow-lg active:scale-95">
              ENTRAR NO SISTEMA
            </button>
          </form>

          <p className="text-center text-sm text-slate-600 font-medium">
            Acesso exclusivo para clínicas parceiras. Precisa de acesso? Fale com a Lumière.
          </p>
        </div>
      </div>
    </div>
  );
}
