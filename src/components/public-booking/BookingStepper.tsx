import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';

export type BookingStep = 'service' | 'time' | 'confirm';

const STEPS: { id: BookingStep; label: string }[] = [
  { id: 'service', label: 'Serviço' },
  { id: 'time', label: 'Horário' },
  { id: 'confirm', label: 'Confirmação' },
];

interface BookingStepperProps {
  current: BookingStep;
  onNavigate?: (step: BookingStep) => void;
}

export function BookingStepper({ current, onNavigate }: BookingStepperProps) {
  const currentIndex = STEPS.findIndex((item) => item.id === current);

  return (
    <nav aria-label="Etapas do agendamento" className="flex items-center gap-1.5 border-b border-border bg-muted/30 px-4 py-3">
      {STEPS.map((item, index) => {
        const isActive = item.id === current;
        const isComplete = index < currentIndex;
        const canNavigate = Boolean(onNavigate) && index < currentIndex;

        return (
          <div key={item.id} className="flex min-w-0 flex-1 items-center gap-1.5">
            <button
              type="button"
              disabled={!canNavigate && !isActive}
              onClick={() => canNavigate && onNavigate?.(item.id)}
              aria-current={isActive ? 'step' : undefined}
              className={cn(
                'flex min-w-0 items-center gap-1.5 rounded-full text-left outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
                canNavigate ? 'cursor-pointer' : 'cursor-default',
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  'grid h-6 w-6 shrink-0 place-items-center rounded-full text-[10px] font-bold transition-colors',
                  isActive && 'bg-primary text-primary-foreground shadow-sm',
                  isComplete && 'bg-primary/15 text-primary',
                  !isActive && !isComplete && 'border border-border bg-card text-muted-foreground',
                )}
              >
                {isComplete ? <Check className="h-3.5 w-3.5" /> : index + 1}
              </span>
              <span
                className={cn(
                  'truncate text-xs font-semibold',
                  isActive ? 'text-foreground' : isComplete ? 'text-foreground/70' : 'text-muted-foreground',
                )}
              >
                {item.label}
              </span>
            </button>
            {index < STEPS.length - 1 && (
              <span
                aria-hidden="true"
                className={cn('ml-auto h-px min-w-2 flex-1', isComplete ? 'bg-primary/40' : 'bg-border')}
              />
            )}
          </div>
        );
      })}
    </nav>
  );
}

export default BookingStepper;
