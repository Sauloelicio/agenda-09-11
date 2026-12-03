import { format, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { MessageSquare, Phone, Trash2, UserRound } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatStoredPhone, toWhatsappNumber } from '@/lib/phone';
import type { Appointment } from '@/types/saas';
import { cn } from '@/lib/utils';

type AppointmentCardProps = {
  appointment: Appointment;
  tenantName: string;
  onDetails: () => void;
  onCancel: () => void;
};

const statusStyles: Record<Appointment['status'], string> = {
  active: 'border-admin-accent/25 bg-admin-accent/10 text-admin-accent',
  completed: 'border-admin-line/15 bg-admin-line/5 text-admin-muted',
  cancelled: 'border-rose-500/20 bg-rose-500/5 text-rose-600 dark:text-rose-300',
};

const statusLabel: Record<Appointment['status'], string> = {
  active: 'Confirmado',
  completed: 'Concluído',
  cancelled: 'Cancelado',
};

export const AppointmentCard = ({ appointment, tenantName, onDetails, onCancel }: AppointmentCardProps) => {
  const isDayAppointment = appointment.time === '00:00';
  const date = parseISO(appointment.date);
  const scheduleText = isDayAppointment
    ? `no dia ${format(date, 'dd/MM/yyyy')} (dia inteiro)`
    : `no dia ${format(date, "dd 'de' MMMM 'às' HH:mm", { locale: ptBR })}`;
  const whatsappText = encodeURIComponent(
    `Olá, ${appointment.client_name}! Confirmando seu agendamento ${scheduleText} para ${appointment.service_name} aqui na ${tenantName}. Te esperamos!`
  );
  const whatsappHref = `https://wa.me/${toWhatsappNumber(appointment.client_phone)}?text=${whatsappText}`;

  return (
    <article className={cn(
      'flex items-center gap-2.5 rounded-lg border px-2.5 py-2 transition-colors',
      appointment.status === 'cancelled'
        ? 'border-admin-line/15 bg-admin-line/5 opacity-70'
        : appointment.status === 'active'
          ? 'border-admin-accent/25 bg-admin-accent/5 hover:border-admin-accent/50'
          : 'border-admin-line/15 bg-admin-line/[0.03] hover:border-admin-accent/30'
    )}>
      <button
        type="button"
        onClick={onDetails}
        className="w-10 shrink-0 text-left font-display text-[10px] font-semibold text-admin-accent"
        aria-label={`Ver detalhes do agendamento das ${appointment.time}`}
      >
        {isDayAppointment ? 'DIA' : appointment.time}
      </button>

      <div className="min-w-0 flex-1">
        <button type="button" onClick={onDetails} className="block w-full truncate text-left text-[11px] font-semibold text-admin-text hover:underline">
          {appointment.client_name}
        </button>
        <span className="block truncate text-[9px] text-admin-muted">
          {appointment.service_name}
          {appointment.professional_name ? ` · ${appointment.professional_name}` : ''}
          {` · R$ ${appointment.price.toFixed(2).replace('.', ',')}`}
        </span>
        <a
          href={`tel:+${toWhatsappNumber(appointment.client_phone)}`}
          className="mt-0.5 inline-flex min-h-6 items-center gap-1 text-[9px] text-admin-accent underline-offset-2 hover:underline"
        >
          <Phone className="h-2.5 w-2.5" aria-hidden="true" />
          {formatStoredPhone(appointment.client_phone)}
        </a>
      </div>

      <Badge variant="outline" className={cn('shrink-0 text-[8px] font-semibold uppercase tracking-wide', statusStyles[appointment.status])}>
        {statusLabel[appointment.status]}
      </Badge>

      <div className="hidden shrink-0 items-center gap-0.5 sm:flex">
        <Button size="icon" variant="ghost" className="h-7 w-7 text-emerald-600 hover:bg-emerald-500/10 dark:text-emerald-400" asChild>
          <a href={whatsappHref} target="_blank" rel="noreferrer" aria-label={`Enviar WhatsApp para ${appointment.client_name}`}>
            <MessageSquare className="h-3.5 w-3.5" />
          </a>
        </Button>
        <Button size="icon" variant="ghost" className="h-7 w-7" onClick={onDetails} aria-label="Ver detalhes">
          <UserRound className="h-3.5 w-3.5" />
        </Button>
        {appointment.status === 'active' && (
          <Button size="icon" variant="ghost" className="h-7 w-7 text-rose-600 hover:bg-rose-500/10 dark:text-rose-400" onClick={onCancel} aria-label="Cancelar agendamento">
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        )}
      </div>
    </article>
  );
};
