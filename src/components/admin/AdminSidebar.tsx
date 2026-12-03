import { ADMIN_TABS, type AdminTab } from '@/components/admin/tabs';
import { cn } from '@/lib/utils';

type AdminSidebarProps = {
  value: AdminTab;
  onChange: (value: AdminTab) => void;
  tenantName: string;
  planLabel: string;
};

export const AdminSidebar = ({ value, onChange, tenantName, planLabel }: AdminSidebarProps) => (
  <aside className="hidden w-[184px] shrink-0 border-r border-admin-line/15 bg-admin-soft/60 p-3 sm:block">
    <p className="px-2 pb-2 text-[9px] font-semibold uppercase tracking-[0.22em] text-admin-muted">
      Gestão
    </p>
    <nav aria-label="Seções do painel" className="space-y-0.5">
      {ADMIN_TABS.map(({ value: tabValue, short, icon: Icon }) => {
        const active = value === tabValue;
        return (
          <button
            key={tabValue}
            type="button"
            onClick={() => onChange(tabValue)}
            aria-current={active ? 'page' : undefined}
            className={cn(
              'flex w-full items-center gap-2 rounded-md px-2 py-2 text-left text-[11px] transition-colors',
              active
                ? 'bg-admin-accent/10 font-semibold text-admin-accent'
                : 'text-admin-muted hover:bg-admin-accent/10 hover:text-admin-text'
            )}
          >
            <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">{short === 'Config.' ? 'Configurações' : short}</span>
          </button>
        );
      })}
    </nav>

    <div className="mt-5 rounded-lg border border-admin-line/15 bg-admin-soft/70 p-2.5">
      <p className="truncate text-[10px] font-semibold text-admin-text">{tenantName}</p>
      <p className="mt-1 text-[9px] text-admin-muted">{planLabel}</p>
    </div>
  </aside>
);
