import { cn } from '@/lib/utils';

type PhonePreviewProps = {
  slug: string;
  title: string;
  eager?: boolean;
  className?: string;
};

/**
 * Moldura de celular com a página pública de agendamento real dentro.
 * O modo ?embed=1 esconde a barra de demonstração e o atalho do painel.
 */
export const PhonePreview = ({ slug, title, eager = false, className }: PhonePreviewProps) => {
  return (
    <div className={cn('relative mx-auto w-full max-w-[300px]', className)}>
      <div className="relative rounded-[2.6rem] border-[10px] border-lp-charcoal bg-lp-charcoal shadow-[0_30px_70px_-25px_rgba(23,23,20,0.55)]">
        <div className="absolute left-1/2 top-2 z-20 h-5 w-24 -translate-x-1/2 rounded-full bg-lp-charcoal" />
        <div className="relative overflow-hidden rounded-[1.9rem] bg-white">
          <div className="relative" style={{ aspectRatio: '9 / 18.5' }}>
            <iframe
              key={slug}
              src={`/${slug}?embed=1`}
              title={`Agenda online de ${title}`}
              className="h-full w-full border-0"
              loading={eager ? 'eager' : 'lazy'}
            />
            <a
              href={`/${slug}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Abrir a agenda de ${title} em uma nova aba`}
              className="absolute inset-0 md:hidden"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default PhonePreview;
