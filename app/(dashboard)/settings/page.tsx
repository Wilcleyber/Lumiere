import ClinicForm from "@/components/forms/clinic-form";
import ClinicHoursForm from "@/components/forms/clinic-hours-form";
import { ensureClinic } from "@/lib/actions/clinic";

export default async function SettingsPage() {
  const clinic = await ensureClinic();

  if (!clinic) {
    return (
      <div className="p-6 bg-red-50 border border-red-200 text-red-600 rounded-xl">
        Não foi possível carregar os dados da clínica.
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-black text-slate-900 tracking-tight">Configurações</h1>
      </div>

      <section className="bg-white rounded-3xl shadow-sm border border-slate-100 p-8">
        <h2 className="text-xl font-black text-slate-800 mb-6">Dados da Clínica</h2>
        <ClinicForm clinic={clinic} />
      </section>

      <section className="bg-white rounded-3xl shadow-sm border border-slate-100 p-8">
        <h2 className="text-xl font-black text-slate-800 mb-6">Horário de Atendimento</h2>
        <ClinicHoursForm clinic={clinic} />
      </section>

      <section className="bg-white rounded-3xl shadow-sm border border-slate-100 p-8">
        <h2 className="text-xl font-black text-slate-800 mb-3">Link de agendamento da Luna</h2>
        {process.env.NEXT_PUBLIC_BOT_URL ? (
          <a
            href={`${process.env.NEXT_PUBLIC_BOT_URL.replace(/\/$/, "")}/c/${clinic.slug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono text-lg text-slate-900 mb-2 inline-block"
          >
            {`${process.env.NEXT_PUBLIC_BOT_URL.replace(/\/$/, "")}/c/${clinic.slug}`}
          </a>
        ) : (
          <p className="font-mono text-lg text-slate-900 mb-2">/c/{clinic.slug}</p>
        )}
        <p className="text-xs text-slate-600">
          Mudanças em serviços, horários e nome levam até 5 minutos para aparecer na Luna.
        </p>
        <p className="text-sm text-slate-500">
          Este endereço será usado pela Luna para atender a sua clínica.
        </p>
      </section>
    </div>
  );
}
