import { Link } from 'react-router-dom';
import {
  Crown,
  ExternalLink,
  LogOut,
  Moon,
  MoreVertical,
  Share2,
  Sun,
  UserRound,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { AuthUser } from '@/contexts/AuthContext';
import type { Tenant } from '@/types/saas';
import { cn } from '@/lib/utils';

type AdminHeaderProps = {
  tenants: Tenant[];
  currentTenant: Tenant;
  user: AuthUser | null;
  demoMode: boolean;
  subscriptionStatus: string;
  isBlockedSubscription: boolean;
  trialDaysRemaining: number;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  onSelectTenant: (id: string) => void;
  onLogout: () => void;
};

export const AdminHeader = ({
  tenants,
  currentTenant,
  user,
  demoMode,
  subscriptionStatus,
  isBlockedSubscription,
  trialDaysRemaining,
  theme,
  onToggleTheme,
  onSelectTenant,
  onLogout,
}: AdminHeaderProps) => {
  const statusLabel = demoMode
    ? 'Demonstração fictícia'
    : subscriptionStatus === 'active'
      ? 'Assinatura ativa'
      : isBlockedSubscription
        ? 'Assinatura suspensa'
        : `Teste grátis · ${trialDaysRemaining} ${trialDaysRemaining === 1 ? 'dia' : 'dias'}`;

  const statusClass = demoMode || subscriptionStatus === 'active'
    ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20 dark:text-emerald-400'
    : isBlockedSubscription
      ? 'bg-destructive/10 text-destructive border-destructive/20'
      : trialDaysRemaining <= 2
        ? 'bg-amber-500/10 text-amber-600 border-amber-500/20 dark:text-amber-400'
        : 'bg-admin-accent/15 text-admin-accent border-admin-accent/40';

  const statusDot = isBlockedSubscription && !demoMode ? 'bg-destructive' : 'bg-emerald-500';

  const statusBadge = (
    <Badge variant="outline" className={cn('text-[11px] font-semibold gap-1.5 py-1', statusClass)}>
      <span className={cn('h-1.5 w-1.5 rounded-full animate-pulse', statusDot)} />
      {statusLabel}
    </Badge>
  );

  return (
    <header className="sticky top-0 z-40 border-b border-admin-line/15 bg-admin-bg/95 backdrop-blur supports-[backdrop-filter]:bg-admin-bg/90">
      <div className="border-b border-admin-line/15 bg-admin-soft/70 px-4 py-2">
        <div className="mx-auto flex w-full max-w-6xl items-center gap-2">
          <span className="flex gap-1.5" aria-hidden="true">
            <span className="h-2 w-2 rounded-full bg-admin-accent/40" />
            <span className="h-2 w-2 rounded-full bg-admin-accent/30" />
            <span className="h-2 w-2 rounded-full bg-admin-line/25" />
          </span>
          <span className="ml-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-admin-muted">
            Painel
          </span>
          <span className="ml-auto rounded-full border border-admin-accent/40 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.12em] text-admin-accent">
            Área do proprietário
          </span>
        </div>
      </div>

      <div className="mx-auto flex min-h-16 w-full max-w-6xl flex-col gap-2 px-4 py-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:py-0">
        <div className="flex min-w-0 items-center gap-2.5">
          <Link to="/" className="flex shrink-0 items-center gap-2" aria-label="agendaresolvida — início">
            <img src="/logo.png" alt="" className="h-8 w-8 object-contain" />
            <span className="hidden font-display text-[15px] font-bold tracking-tight text-admin-text sm:inline">
              agenda<span className="text-admin-accent">resolvida</span>
            </span>
          </Link>

          <div className="hidden h-5 w-px bg-admin-line/20 sm:block" />

          <Select
            value={currentTenant.id}
            onValueChange={onSelectTenant}
          >
            <SelectTrigger
              aria-label="Estabelecimento"
              className="h-10 min-w-0 flex-1 bg-admin-panel text-xs font-semibold sm:h-9 sm:w-[220px] sm:flex-none"
            >
              <SelectValue placeholder="Selecione o negócio" />
            </SelectTrigger>
            <SelectContent>
              {tenants
                .filter((t) => demoMode ? t.id.startsWith('tenant-') : user?.ownedTenantIds.includes(t.id))
                .map((t) => (
                  <SelectItem key={t.id} value={t.id} className="text-xs">
                    {t.name}
                  </SelectItem>
                ))}
            </SelectContent>
          </Select>

          <span className="sm:hidden">{statusBadge}</span>
        </div>

        <div className="hidden items-center gap-2 md:flex">
          {statusBadge}

          <Button
            size="icon"
            variant="outline"
            onClick={onToggleTheme}
            className="h-9 w-9"
            aria-label={theme === 'dark' ? 'Ativar tema claro' : 'Ativar tema escuro'}
            title={theme === 'dark' ? 'Ativar tema claro' : 'Ativar tema escuro'}
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>

          {user && (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-admin-muted">
              <span className="flex h-6 w-6 items-center justify-center rounded-full border border-admin-accent/40 bg-admin-accent/15 text-[10px] font-bold text-admin-accent">
                {user.name.charAt(0).toUpperCase()}
              </span>
              {user.name.split(' ')[0]}
            </span>
          )}

          <Button size="sm" variant="outline" asChild className="h-9 text-xs">
            <Link to={`/${currentTenant.slug}`} target="_blank" rel="noreferrer">
              <ExternalLink className="mr-1.5 h-3.5 w-3.5" />
              Ver Agendamento
            </Link>
          </Button>

          {!demoMode && user?.isMaster && (
            <Button size="sm" variant="outline" asChild className="h-9 border-admin-accent/40 text-xs text-admin-accent">
              <Link to="/master">
                <Crown className="mr-1.5 h-3.5 w-3.5" />
                Painel Master
              </Link>
            </Button>
          )}

          {demoMode ? (
            <Button size="sm" variant="ghost" asChild className="h-9 text-xs text-admin-muted">
              <Link to="/">Sair da demonstração</Link>
            </Button>
          ) : (
            <Button size="sm" variant="ghost" onClick={onLogout} className="h-9 text-xs text-admin-muted hover:text-destructive" title="Sair da conta">
              <LogOut className="h-4 w-4" />
            </Button>
          )}
        </div>

        <div className="md:hidden">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button size="icon" variant="outline" className="h-10 w-10" aria-label="Abrir menu do painel">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-64">
              <div className="px-2 py-2">
                {statusBadge}
                {user && (
                  <p className="mt-2 flex items-center gap-1.5 text-xs text-admin-muted">
                    <UserRound className="h-3.5 w-3.5" />
                    {user.name}
                  </p>
                )}
              </div>
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={onToggleTheme}>
                {theme === 'dark' ? <Sun className="mr-2 h-4 w-4" /> : <Moon className="mr-2 h-4 w-4" />}
                {theme === 'dark' ? 'Tema claro' : 'Tema escuro'}
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link to={`/${currentTenant.slug}`} target="_blank" rel="noreferrer">
                  <ExternalLink className="mr-2 h-4 w-4" />
                  Ver agendamento
                </Link>
              </DropdownMenuItem>
              {!demoMode && user?.isMaster && (
                <DropdownMenuItem asChild>
                  <Link to="/master">
                    <Crown className="mr-2 h-4 w-4" />
                    Painel Master
                  </Link>
                </DropdownMenuItem>
              )}
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link to="/">
                  <Share2 className="mr-2 h-4 w-4" />
                  {demoMode ? 'Sair da demonstração' : 'Voltar ao site'}
                </Link>
              </DropdownMenuItem>
              {!demoMode && (
                <DropdownMenuItem className="text-destructive focus:text-destructive" onSelect={onLogout}>
                  <LogOut className="mr-2 h-4 w-4" />
                  Sair da conta
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
};
