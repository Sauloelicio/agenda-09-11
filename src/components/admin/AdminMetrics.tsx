type AdminMetricsProps = {
  metrics: {
    totalRevenue: number;
    activeAppointmentsCount: number;
    todayAppointmentsCount: number;
    completedCount: number;
  };
};

export const AdminMetrics = ({ metrics }: AdminMetricsProps) => (
  <div className="grid grid-cols-3 gap-1.5">
    <div className="rounded-lg border border-admin-line/15 bg-admin-soft/60 px-2 py-2">
      <p className="font-display text-sm font-bold tabular-nums text-admin-text">
        {metrics.activeAppointmentsCount}
      </p>
      <p className="mt-0.5 text-[8px] font-semibold uppercase tracking-wide text-admin-muted">
        Confirmados
      </p>
    </div>
    <div className="rounded-lg border border-admin-line/15 bg-admin-soft/60 px-2 py-2">
      <p className="font-display text-sm font-bold tabular-nums text-admin-text">
        R$ {metrics.totalRevenue.toFixed(0)}
      </p>
      <p className="mt-0.5 text-[8px] font-semibold uppercase tracking-wide text-admin-muted">
        Previsto
      </p>
    </div>
    <div className="rounded-lg border border-admin-line/15 bg-admin-soft/60 px-2 py-2">
      <p className="font-display text-sm font-bold tabular-nums text-admin-text">
        {metrics.todayAppointmentsCount}
      </p>
      <p className="mt-0.5 text-[8px] font-semibold uppercase tracking-wide text-admin-muted">
        Hoje
      </p>
    </div>
  </div>
);
