import { Link } from 'react-router-dom';
import { ArrowUpRight, Check, Copy, Link2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

type BookingLinkBannerProps = {
  url: string;
  copied: boolean;
  onCopy: () => void;
};

export const BookingLinkBanner = ({ url, copied, onCopy }: BookingLinkBannerProps) => (
  <section className="relative overflow-hidden rounded-2xl border border-admin-accent/25 bg-admin-soft/50 p-4 sm:p-5">
    <div className="pointer-events-none absolute -right-10 -top-12 h-32 w-32 rounded-full bg-admin-accent/15 blur-2xl" aria-hidden="true" />
    <div className="relative flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
      <div className="min-w-0 space-y-1.5">
        <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-admin-accent">
          <Link2 className="h-3.5 w-3.5" />
          Link de agendamento
        </p>
        <p className="text-sm font-medium leading-snug text-admin-text">
          Compartilhe na bio do Instagram ou envie por WhatsApp para receber agendamentos.
        </p>
        <p className="max-w-full truncate font-mono text-xs text-admin-muted select-all">{url}</p>
      </div>

      <div className="flex w-full shrink-0 items-center gap-2 md:w-auto">
        <Button size="sm" variant="outline" className="h-10 flex-1 bg-admin-bg text-xs md:flex-none" onClick={onCopy}>
          {copied ? <Check className="mr-1.5 h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" /> : <Copy className="mr-1.5 h-3.5 w-3.5" />}
          {copied ? 'Copiado!' : 'Copiar link'}
        </Button>
        <Button size="sm" className="h-10 flex-1 text-xs md:flex-none" asChild>
          <Link to={new URL(url).pathname} target="_blank" rel="noreferrer">
            Abrir página
            <ArrowUpRight className="ml-1 h-3.5 w-3.5" />
          </Link>
        </Button>
      </div>
    </div>
  </section>
);
