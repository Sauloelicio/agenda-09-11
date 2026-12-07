import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  ChevronRight,
  Clock3,
  Lock,
  RotateCcw,
  Scissors,
  UserRound,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatBRL } from '@/lib/billing';

type DemoStep = 'service' | 'time' | 'review' | 'done';

const services = [
  { id: 'corte', name: 'Corte Degradê & Tesoura', minutes: 40, price: 55 },
  { id: 'barba', name: 'Barba Terapia', minutes: 30, price: 45 },
  { id: 'combo', name: 'Combo Corte + Barba', minutes: 60, price: 85 },
] as const;

const professionals = [
  { id: 'carlos', name: 'Carlos', role: 'Mestre da navalha', initials: 'CM' },
  { id: 'rodrigo', name: 'Rodrigo', role: 'Barbeiro & visagista', initials: 'RF' },
] as const;

const times = ['09:00', '10:20', '11:40', '14:00', '15:20', '16:40', '18:00', '19:20'];

const buildDays = () => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return Array.from({ length: 5 }, (_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() + index);
    return date;
  });
};

const weekdayFormatter = new Intl.DateTimeFormat('pt-BR', { weekday: 'short' });
const dayFormatter = new Intl.DateTimeFormat('pt-BR', { day: '2-digit' });
const monthFormatter = new Intl.DateTimeFormat('pt-BR', { month: 'short' });
const fullDateFormatter = new Intl.DateTimeFormat('pt-BR', {
  weekday: 'long',
  day: '2-digit',
  month: 'short',
});

const clean = (value: string) => value.replace('.', '');

const steps: { id: DemoStep; label: string; number: string }[] = [
  { id: 'service', label: 'Serviço', number: '1' },
  { id: 'time', label: 'Horário', number: '2' },
  { id: 'review', label: 'Confirmação', number: '3' },
];

const stepOrder: DemoStep[] = ['service', 'time', 'review', 'done'];

/**
 * Demonstração interativa do fluxo público de agendamento.
 * Usa os mesmos serviços e profissionais da página demo da Barbearia Vintage.
 * Nenhum dado é enviado ao Supabase — o estado vive apenas neste componente.
 */
export const BookingDemo = () => {
  const [step, setStep] = useState<DemoStep>('service');
  const [serviceId, setServiceId] = useState<string>(services[0].id);
  const [professionalId, setProfessionalId] = useState<string>(professionals[0].id);
  const [dayIndex, setDayIndex] = useState(0);
  const [selectedTime, setSelectedTime] = useState('');

  const days = useMemo(buildDays, []);
  const service = services.find((item) => item.id === serviceId) ?? services[0];
  const professional =
    professionals.find((item) => item.id === professionalId) ?? professionals[0];
  const activeStepIndex = stepOrder.indexOf(step);

  const reset = () => {
    setStep('service');
    setServiceId(services[0].id);
    setProfessionalId(professionals[0].id);
    setDayIndex(0);
    setSelectedTime('');
  };

  const selectService = (id: string) => {
    setServiceId(id);
    setSelectedTime('');
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-lp-line/80 bg-lp-offwhite text-lp-charcoal shadow-[0_36px_90px_-38px_rgba(0,0,0,0.75)]">
      {/* Barra de navegador */}
      <div className="flex items-center gap-2 border-b border-lp-line/60 bg-lp-graphite px-4 py-2.5">
        <span className="flex gap-1.5" aria-hidden="true">
          <span className="h-2 w-2 rounded-full bg-lp-offwhite/20" />
          <span className="h-2 w-2 rounded-full bg-lp-offwhite/20" />
          <span className="h-2 w-2 rounded-full bg-lp-offwhite/20" />
        </span>
        <div className="ml-1.5 flex min-w-0 flex-1 items-center gap-1.5 rounded-md bg-lp-charcoal/70 px-2.5 py-1.5">
          <Lock className="h-2.5 w-2.5 shrink-0 text-lp-champagne/80" aria-hidden="true" />
          <span className="truncate text-[10px] tracking-tight text-lp-muted">
            agendaresolvida.com.br/barbearia-vintage
          </span>
        </div>
        <span className="rounded-full border border-lp-champagne/30 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.14em] text-lp-champagne">
          Demo
        </span>
      </div>

      {/* Cabeçalho do estabelecimento */}
      <div className="border-b border-lp-line bg-white px-4 py-4 sm:px-5">
        <div className="flex items-center gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-lp-charcoal/10 bg-lp-charcoal font-serif text-lg text-lp-champagne">
            BV
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-lp-charcoal/65">
              Barbearia · Jardins
            </p>
            <p className="truncate font-serif text-[1.3rem] leading-tight text-lp-charcoal">
              Barbearia Vintage Club
            </p>
          </div>
          <span className="hidden shrink-0 items-center gap-1 rounded-full border border-emerald-700/15 bg-emerald-50 px-2 py-1 text-[9px] font-semibold text-emerald-800 sm:inline-flex">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
            Aberto
          </span>
        </div>
      </div>

      {/* Etapas */}
      <div className="flex items-center gap-1.5 border-b border-lp-line/70 bg-white px-4 py-2.5 sm:px-5">
        {steps.map((item, index) => {
          const itemIndex = stepOrder.indexOf(item.id);
          const isActive = step === item.id;
          const isComplete = activeStepIndex > itemIndex;
          return (
            <div key={item.id} className="flex min-w-0 flex-1 items-center gap-1.5">
              <span
                className={cn(
                  'grid h-5 w-5 shrink-0 place-items-center rounded-full text-[9px] font-bold transition-colors',
                  isActive && 'bg-lp-charcoal text-lp-champagne',
                  isComplete && 'bg-lp-champagne text-lp-charcoal',
                  !isActive && !isComplete && 'border border-lp-charcoal/15 text-lp-charcoal/60',
                )}
                aria-hidden="true"
              >
                {isComplete ? <Check className="h-3 w-3" /> : item.number}
              </span>
              <span
                className={cn(
                  'truncate text-[10px] font-semibold tracking-tight transition-colors',
                  isActive
                    ? 'text-lp-charcoal'
                    : isComplete
                      ? 'text-lp-charcoal/60'
                      : 'text-lp-charcoal/60',
                )}
              >
                {item.label}
              </span>
              {index < steps.length - 1 && (
                <span className="ml-auto h-px min-w-2 flex-1 bg-lp-charcoal/10" aria-hidden="true" />
              )}
            </div>
          );
        })}
      </div>

      <div className="min-h-[332px] px-4 py-4 sm:px-5 sm:py-5">
        {step === 'service' && (
          <div>
            <div className="flex items-end justify-between gap-3">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-lp-charcoal/65">
                  Passo 1
                </p>
                <p className="mt-0.5 text-sm font-semibold text-lp-charcoal">Escolha o serviço</p>
              </div>
              <span className="text-[10px] text-lp-charcoal/65">Agenda de hoje</span>
            </div>

            <div className="mt-3 space-y-2" role="group" aria-label="Escolha o serviço">
              {services.map((item) => {
                const isSelected = item.id === serviceId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => selectService(item.id)}
                    aria-pressed={isSelected}
                    className={cn(
                      'w-full rounded-xl border px-3 py-2.5 text-left transition-colors',
                      isSelected
                        ? 'border-lp-charcoal bg-lp-charcoal text-lp-offwhite shadow-sm'
                        : 'border-lp-charcoal/10 bg-white text-lp-charcoal hover:border-lp-charcoal/30',
                    )}
                  >
                    <span className="flex items-center justify-between gap-3">
                      <span className="flex min-w-0 items-center gap-2">
                        <Scissors
                          className={cn(
                            'h-3.5 w-3.5 shrink-0',
                            isSelected ? 'text-lp-champagne' : 'text-lp-charcoal/60',
                          )}
                          aria-hidden="true"
                        />
                        <span className="truncate text-[12px] font-semibold">{item.name}</span>
                      </span>
                      <span className="shrink-0 text-[12px] font-semibold">
                        {formatBRL(item.price * 100)}
                      </span>
                    </span>
                    <span
                      className={cn(
                        'mt-1 flex items-center gap-1 pl-5 text-[10px]',
                        isSelected ? 'text-lp-offwhite/55' : 'text-lp-charcoal/65',
                      )}
                    >
                      <Clock3 className="h-2.5 w-2.5" aria-hidden="true" />
                      {item.minutes} min
                    </span>
                  </button>
                );
              })}
            </div>

            <p className="mt-3.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-lp-charcoal/65">
              Profissional
            </p>
            <div className="mt-2 grid grid-cols-2 gap-2" role="group" aria-label="Escolha o profissional">
              {professionals.map((item) => {
                const isSelected = item.id === professionalId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setProfessionalId(item.id)}
                    aria-pressed={isSelected}
                    className={cn(
                      'flex items-center gap-2 rounded-lg border px-2.5 py-2 text-left transition-colors',
                      isSelected
                        ? 'border-lp-champagne bg-lp-champagne/15'
                        : 'border-lp-charcoal/10 bg-white hover:border-lp-charcoal/25',
                    )}
                  >
                    <span
                      className={cn(
                        'grid h-6 w-6 shrink-0 place-items-center rounded-full text-[8px] font-bold',
                        isSelected
                          ? 'bg-lp-charcoal text-lp-champagne'
                          : 'bg-lp-charcoal/[0.06] text-lp-charcoal/70',
                      )}
                    >
                      {item.initials}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-[11px] font-semibold">{item.name}</span>
                      <span className="block truncate text-[9px] text-lp-charcoal/65">
                        {item.role}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setStep('time')}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-[10px] bg-lp-champagne px-4 py-3 text-[12px] font-bold text-lp-charcoal transition-colors hover:bg-[#dec49a]"
            >
              Ver horários
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        )}

        {step === 'time' && (
          <div>
            <button
              type="button"
              onClick={() => setStep('service')}
              className="inline-flex items-center gap-1 text-[10px] font-semibold text-lp-charcoal/70 transition-colors hover:text-lp-charcoal"
            >
              <ArrowLeft className="h-3 w-3" aria-hidden="true" />
              Trocar serviço
            </button>

            <div className="mt-2 flex items-end justify-between gap-3">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-lp-charcoal/65">
                  Passo 2
                </p>
                <p className="mt-0.5 text-sm font-semibold text-lp-charcoal">Escolha data e horário</p>
              </div>
              <span className="flex items-center gap-1 text-[10px] text-lp-charcoal/65">
                <CalendarDays className="h-3 w-3" aria-hidden="true" />
                {service.minutes} min
              </span>
            </div>

            <div
              className="lp-scrollbar-none -mx-1 mt-3 flex gap-1.5 overflow-x-auto px-1 pb-1"
              role="group"
              aria-label="Escolha o dia"
            >
              {days.map((date, index) => {
                const isSelected = index === dayIndex;
                return (
                  <button
                    key={date.toISOString()}
                    type="button"
                    onClick={() => {
                      setDayIndex(index);
                      setSelectedTime('');
                    }}
                    aria-pressed={isSelected}
                    className={cn(
                      'min-w-[48px] flex-1 rounded-lg border px-1 py-2 text-center transition-colors',
                      isSelected
                        ? 'border-lp-charcoal bg-lp-charcoal text-lp-offwhite'
                        : 'border-lp-charcoal/10 bg-white hover:border-lp-charcoal/30',
                    )}
                  >
                    <span
                      className={cn(
                        'block text-[9px] font-semibold uppercase tracking-wide',
                        isSelected ? 'text-lp-champagne' : 'text-lp-charcoal/65',
                      )}
                    >
                      {index === 0 ? 'Hoje' : clean(weekdayFormatter.format(date))}
                    </span>
                    <span className="mt-0.5 block text-[15px] font-semibold leading-none">
                      {dayFormatter.format(date)}
                    </span>
                    <span
                      className={cn(
                        'mt-0.5 block text-[8px] uppercase',
                        isSelected ? 'text-lp-offwhite/55' : 'text-lp-charcoal/60',
                      )}
                    >
                      {clean(monthFormatter.format(date))}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-3 grid grid-cols-4 gap-1.5" role="group" aria-label="Escolha o horário">
              {times.map((time) => {
                const isSelected = time === selectedTime;
                return (
                  <button
                    key={time}
                    type="button"
                    onClick={() => setSelectedTime(time)}
                    aria-pressed={isSelected}
                    className={cn(
                      'min-h-[36px] rounded-md border px-1 py-2 text-[11px] font-semibold transition-colors',
                      isSelected
                        ? 'border-lp-charcoal bg-lp-charcoal text-lp-champagne'
                        : 'border-lp-charcoal/10 bg-white text-lp-charcoal/70 hover:border-lp-charcoal/35 hover:text-lp-charcoal',
                    )}
                  >
                    {time}
                  </button>
                );
              })}
            </div>

            <div className="mt-3.5 rounded-lg border border-lp-charcoal/10 bg-white px-3 py-2">
              <p className="flex items-center gap-1.5 text-[10px] text-lp-charcoal/70">
                <UserRound className="h-3 w-3" aria-hidden="true" />
                <span className="truncate">
                  {service.name} · {professional.name}
                </span>
              </p>
            </div>

            <button
              type="button"
              onClick={() => setStep('review')}
              disabled={!selectedTime}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-[10px] bg-lp-champagne px-4 py-3 text-[12px] font-bold text-lp-charcoal transition-colors hover:bg-[#dec49a] disabled:cursor-not-allowed disabled:opacity-40"
            >
              {selectedTime ? `Revisar ${selectedTime}` : 'Escolha um horário'}
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        )}

        {step === 'review' && (
          <div>
            <button
              type="button"
              onClick={() => setStep('time')}
              className="inline-flex items-center gap-1 text-[10px] font-semibold text-lp-charcoal/70 transition-colors hover:text-lp-charcoal"
            >
              <ArrowLeft className="h-3 w-3" aria-hidden="true" />
              Alterar horário
            </button>

            <div className="mt-2">
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-lp-charcoal/65">
                Passo 3
              </p>
              <p className="mt-0.5 text-sm font-semibold text-lp-charcoal">Revise seu agendamento</p>
            </div>

            <dl className="mt-3 divide-y divide-lp-charcoal/10 overflow-hidden rounded-xl border border-lp-charcoal/10 bg-white">
              {[
                { label: 'Serviço', value: service.name },
                { label: 'Profissional', value: professional.name },
                {
                  label: 'Quando',
                  value: `${clean(fullDateFormatter.format(days[dayIndex]))} · ${selectedTime}`,
                },
                { label: 'Duração', value: `${service.minutes} minutos` },
              ].map((row) => (
                <div key={row.label} className="flex items-start justify-between gap-4 px-3 py-2">
                  <dt className="text-[10px] uppercase tracking-wide text-lp-charcoal/60">
                    {row.label}
                  </dt>
                  <dd className="text-right text-[10px] font-semibold text-lp-charcoal">
                    {row.value}
                  </dd>
                </div>
              ))}
              <div className="flex items-center justify-between gap-4 bg-lp-charcoal px-3 py-2.5 text-lp-offwhite">
                <dt className="text-[10px] uppercase tracking-wide text-lp-offwhite/65">Total</dt>
                <dd className="text-sm font-semibold text-lp-champagne">
                  {formatBRL(service.price * 100)}
                </dd>
              </div>
            </dl>

            <button
              type="button"
              onClick={() => setStep('done')}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-[10px] bg-lp-charcoal px-4 py-3 text-[12px] font-bold text-lp-champagne transition-colors hover:bg-lp-graphite"
            >
              Confirmar demonstração
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <p className="mt-2 text-center text-[9px] leading-relaxed text-lp-charcoal/60">
              Demonstração: nenhum agendamento será enviado.
            </p>
          </div>
        )}

        {step === 'done' && (
          <div role="status" className="flex min-h-[300px] flex-col items-center justify-center text-center">
            <span className="grid h-14 w-14 place-items-center rounded-full bg-lp-charcoal text-lp-champagne">
              <Check className="h-6 w-6" aria-hidden="true" />
            </span>
            <p className="mt-4 font-serif text-2xl leading-tight text-lp-charcoal">
              Horário confirmado
            </p>
            <p className="mt-1.5 max-w-[260px] text-[11px] leading-relaxed text-lp-charcoal/70">
              Esta é uma demonstração. Nenhum agendamento real foi criado.
            </p>

            <div className="mt-4 w-full rounded-xl border border-lp-charcoal/10 bg-white p-3 text-left">
              <p className="text-[11px] font-semibold text-lp-charcoal">{service.name}</p>
              <p className="mt-1 text-[10px] text-lp-charcoal/70">
                {professional.name} · {clean(fullDateFormatter.format(days[dayIndex]))} ·{' '}
                {selectedTime}
              </p>
            </div>

            <div className="mt-4 flex w-full flex-col gap-2 sm:flex-row">
              <a
                href="/barbearia-vintage"
                className="flex flex-1 items-center justify-center gap-1.5 rounded-[10px] bg-lp-champagne px-3 py-2.5 text-[11px] font-bold text-lp-charcoal transition-colors hover:bg-[#dec49a]"
              >
                Abrir agenda real
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <button
                type="button"
                onClick={reset}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-[10px] border border-lp-charcoal/15 px-3 py-2.5 text-[11px] font-semibold text-lp-charcoal transition-colors hover:border-lp-charcoal/35"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Refazer
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default BookingDemo;
