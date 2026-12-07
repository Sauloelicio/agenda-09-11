import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Clock,
  Plus,
  Scissors,
  Settings,
  Trash2,
  Users,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useSaas } from '@/contexts/SaasContext';
import { useAuth } from '@/contexts/AuthContext';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { BillingBanner } from '@/components/BillingBanner';
import { TenantLogoField } from '@/components/TenantLogoField';
import {
  deleteTenantLogoByUrl,
  getLogoErrorMessage,
  reportLogoFailure,
  uploadTenantLogo,
  type LogoErrorStage,
} from '@/lib/tenant-logo';
import { AdminHeader } from '@/components/admin/AdminHeader';
import { BookingLinkBanner } from '@/components/admin/BookingLinkBanner';
import { AdminSidebar } from '@/components/admin/AdminSidebar';
import { AdminTabsNav } from '@/components/admin/AdminTabsNav';
import type { AdminTab } from '@/components/admin/tabs';
import { AgendaDay } from '@/components/admin/AgendaDay';
import { ServiceDurationField } from '@/components/admin/ServiceDurationField';
import { cn } from '@/lib/utils';

type AdminTheme = 'dark' | 'light';
const ADMIN_THEME_KEY = 'agendaresolvida:admin-theme';

const DAYS = [
  { id: 0, label: 'Dom' },
  { id: 1, label: 'Seg' },
  { id: 2, label: 'Ter' },
  { id: 3, label: 'Qua' },
  { id: 4, label: 'Qui' },
  { id: 5, label: 'Sex' },
  { id: 6, label: 'Sáb' },
];

export const AdminDashboard = ({ demoMode = false }: { demoMode?: boolean }) => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { user, logout } = useAuth();
  const {
    tenants,
    currentTenant,
    setCurrentTenant,
    services,
    professionals,
    appointments,
    addService,
    deleteService,
    updateServiceDuration,
    addProfessional,
    deleteProfessional,
    updateTenantSettings,
    updateTenantInfo,
    cancelAppointment,
    getTenantMetrics,
  } = useSaas();

  const [tab, setTab] = useState<AdminTab>('appointments');
  const [theme, setTheme] = useState<AdminTheme>(() => {
    if (typeof window === 'undefined') return 'light';
    return window.localStorage.getItem(ADMIN_THEME_KEY) === 'dark' ? 'dark' : 'light';
  });
  const [copied, setCopied] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string>(format(new Date(), 'yyyy-MM-dd'));

  // Modals state
  const [isServiceModalOpen, setIsServiceModalOpen] = useState(false);
  const [newServiceName, setNewServiceName] = useState('');
  const [newServicePrice, setNewServicePrice] = useState(60);
  const [newServiceDuration, setNewServiceDuration] = useState(40);
  const [newServiceCapacity, setNewServiceCapacity] = useState(1);

  const [isProModalOpen, setIsProModalOpen] = useState(false);
  const [newProName, setNewProName] = useState('');
  const [newProRole, setNewProRole] = useState('Profissional');
  const [newProPhone, setNewProPhone] = useState('');

  // Settings form local state
  const [bookingMode, setBookingMode] = useState<'time' | 'day'>(currentTenant?.settings.booking_mode || 'time');
  const [openTime, setOpenTime] = useState(currentTenant?.settings.open_time || '09:00');
  const [closeTime, setCloseTime] = useState(currentTenant?.settings.close_time || '19:00');
  const [lunchStart, setLunchStart] = useState(currentTenant?.settings.lunch_start || '');
  const [lunchEnd, setLunchEnd] = useState(currentTenant?.settings.lunch_end || '');
  const [openWeekdays, setOpenWeekdays] = useState<number[]>(currentTenant?.settings.open_weekdays || [1, 2, 3, 4, 5, 6]);

  // Company info local state
  const [bizName, setBizName] = useState(currentTenant?.name || '');
  const [bizPhone, setBizPhone] = useState(currentTenant?.phone || '');
  const [bizBio, setBizBio] = useState(currentTenant?.bio || '');
  const [isSavingLogo, setIsSavingLogo] = useState(false);

  useEffect(() => {
    window.localStorage.setItem(ADMIN_THEME_KEY, theme);
    const root = document.documentElement;
    const hadDark = root.classList.contains('dark');
    root.classList.toggle('dark', theme === 'dark');
    root.style.colorScheme = theme;
    return () => {
      root.classList.toggle('dark', hadDark);
      root.style.colorScheme = '';
    };
  }, [theme]);

  useEffect(() => {
    if (!currentTenant) return;
    setBookingMode(currentTenant.settings.booking_mode);
    setOpenTime(currentTenant.settings.open_time);
    setCloseTime(currentTenant.settings.close_time);
    setLunchStart(currentTenant.settings.lunch_start || '');
    setLunchEnd(currentTenant.settings.lunch_end || '');
    setOpenWeekdays(currentTenant.settings.open_weekdays);
    setBizName(currentTenant.name);
    setBizPhone(currentTenant.phone);
    setBizBio(currentTenant.bio || '');
  }, [currentTenant]);

  // Retorno do checkout da Abacate Pay: o webhook confirma a assinatura em instantes.
  useEffect(() => {
    if (demoMode || searchParams.get('billing') !== 'return') return;
    toast.success('Pagamento enviado! Estamos confirmando sua assinatura.');
    searchParams.delete('billing');
    setSearchParams(searchParams, { replace: true });
  }, [demoMode, searchParams, setSearchParams]);

  if (!currentTenant) {
    return (
      <div className="flex min-h-screen items-center justify-center p-4">
        <Card className="w-full max-w-md p-6 text-center">
          <p className="mb-4 text-admin-muted">Nenhum estabelecimento encontrado.</p>
          <Button asChild><Link to="/onboarding">Criar Conta</Link></Button>
        </Card>
      </div>
    );
  }

  const metrics = getTenantMetrics(currentTenant.id);
  const clientBookingUrl = `${window.location.origin}/${currentTenant.slug}`;
  const subscriptionStatus = currentTenant.subscription_status ?? 'trial';
  const isBlockedSubscription = ['expired', 'past_due', 'canceled'].includes(subscriptionStatus);
  const planLabel = demoMode
    ? 'Demonstração fictícia'
    : subscriptionStatus === 'active'
      ? 'Assinatura ativa'
      : isBlockedSubscription
        ? 'Assinatura suspensa'
        : 'Teste grátis';
  const trialDaysRemaining = Math.max(
    0,
    Math.ceil((Date.parse(currentTenant.trial_ends_at) - Date.now()) / (24 * 60 * 60 * 1000))
  );

  const handleSelectTenant = (id: string) => {
    if (demoMode) {
      const found = tenants.find((t) => t.id === id);
      if (found) navigate(`/demo/admin/${found.slug}`);
      return;
    }
    if (user?.ownedTenantIds.includes(id)) {
      const found = tenants.find((t) => t.id === id);
      if (found) setCurrentTenant(found);
    }
  };

  const handleLogout = async () => {
    const result = await logout();
    if (!result.success) {
      toast.error(result.error || 'Não foi possível encerrar a sessão.');
      return;
    }
    navigate('/login');
  };

  const copyLink = () => {
    navigator.clipboard.writeText(clientBookingUrl);
    setCopied(true);
    toast.success('Link do cliente copiado!');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCancelAppointment = async (id: string) => {
    await cancelAppointment(id);
  };

  const handleCreateService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newServiceName.trim()) return;
    try {
      await addService({
        name: newServiceName.trim(),
        price: Number(newServicePrice) || 0,
        duration_minutes: Number(newServiceDuration) || 30,
        max_capacity: Number(newServiceCapacity) || 1,
        active: true,
      });
      setNewServiceName('');
      setIsServiceModalOpen(false);
      toast.success('Serviço cadastrado com sucesso!');
    } catch (error) {
      console.error('Unable to create service:', error);
      toast.error('Não foi possível cadastrar o serviço. Verifique o período de acesso e tente novamente.');
    }
  };

  const handleCreateProfessional = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProName.trim()) return;
    try {
      await addProfessional({
        name: newProName.trim(),
        role: newProRole.trim() || 'Atendente',
        phone: newProPhone.trim(),
        active: true,
      });
      setNewProName('');
      setIsProModalOpen(false);
      toast.success('Profissional adicionado à equipe!');
    } catch (error) {
      console.error('Unable to create professional:', error);
      toast.error('Não foi possível adicionar o profissional. Verifique o período de acesso e tente novamente.');
    }
  };

  const handleSaveSettings = async () => {
    try {
      await updateTenantSettings(currentTenant.id, {
        ...currentTenant.settings,
        booking_mode: bookingMode,
        open_time: openTime,
        close_time: closeTime,
        lunch_start: lunchStart || null,
        lunch_end: lunchEnd || null,
        open_weekdays: openWeekdays,
      });
      toast.success('Configurações da agenda atualizadas!');
    } catch (error) {
      console.error('Unable to save business hours:', error);
      toast.error('Não foi possível salvar os horários. Verifique o período de acesso e tente novamente.');
    }
  };

  const handleSaveCompanyInfo = async () => {
    try {
      await updateTenantInfo(currentTenant.id, {
        name: bizName,
        phone: bizPhone.replace(/\D/g, ''),
        bio: bizBio,
      });
      toast.success('Informações do negócio salvas!');
    } catch (error) {
      console.error('Unable to save business information:', error);
      toast.error('Não foi possível salvar as informações. Verifique o período de acesso e tente novamente.');
    }
  };

  const handleSelectLogo = async (file: File) => {
    if (demoMode) return;
    setIsSavingLogo(true);
    let uploadedUrl: string | null = null;
    let stage: LogoErrorStage = 'upload';
    try {
      uploadedUrl = await uploadTenantLogo(currentTenant.id, file);
      stage = 'database';
      await updateTenantInfo(currentTenant.id, { logo_url: uploadedUrl });
      stage = 'cleanup';
      if (currentTenant.logo_url && currentTenant.logo_url !== uploadedUrl) {
        await deleteTenantLogoByUrl(currentTenant.logo_url);
      }
      toast.success('Logo atualizada!');
    } catch (error) {
      reportLogoFailure(stage, error, { tenantId: currentTenant.id, file });
      if (uploadedUrl) await deleteTenantLogoByUrl(uploadedUrl);
      toast.error(`Não foi possível enviar a logo: ${getLogoErrorMessage(error)}`);
    } finally {
      setIsSavingLogo(false);
    }
  };

  const handleRemoveLogo = async () => {
    if (demoMode || !currentTenant.logo_url) return;
    setIsSavingLogo(true);
    const previousUrl = currentTenant.logo_url;
    try {
      await updateTenantInfo(currentTenant.id, { logo_url: null });
      await deleteTenantLogoByUrl(previousUrl);
      toast.success('Logo removida.');
    } catch (error) {
      console.error('Unable to remove tenant logo:', error);
      toast.error('Não foi possível remover a logo. Tente novamente.');
    } finally {
      setIsSavingLogo(false);
    }
  };

  return (
    <div
      className={cn(
        'admin-shell min-h-screen bg-admin-bg pb-24 text-admin-text sm:pb-16',
        theme === 'dark' && 'dark'
      )}
      data-theme={theme}
    >
      <AdminHeader
        tenants={tenants}
        currentTenant={currentTenant}
        user={user}
        demoMode={demoMode}
        subscriptionStatus={subscriptionStatus}
        isBlockedSubscription={isBlockedSubscription}
        trialDaysRemaining={trialDaysRemaining}
        theme={theme}
        onToggleTheme={() => setTheme((current) => current === 'dark' ? 'light' : 'dark')}
        onSelectTenant={handleSelectTenant}
        onLogout={() => void handleLogout()}
      />

      <main className="mx-auto w-full max-w-6xl space-y-5 px-4 py-5 sm:space-y-6 sm:py-6">
        <h1 className="sr-only">Painel de {currentTenant.name}</h1>
        <BillingBanner tenant={currentTenant} demoMode={demoMode} />
        <BookingLinkBanner url={clientBookingUrl} copied={copied} onCopy={copyLink} />

        <div className="overflow-hidden rounded-2xl border border-admin-line/15 bg-admin-panel">
        <Tabs value={tab} onValueChange={(value) => setTab(value as AdminTab)}>
          <div className="grid sm:grid-cols-[196px_1fr]">
            <AdminSidebar
              value={tab}
              onChange={setTab}
              tenantName={currentTenant.name}
              planLabel={planLabel}
            />

            <div className="min-w-0 p-3 sm:p-4">
          <TabsContent value="appointments" className="mt-0">
            <AgendaDay
              appointments={appointments}
              selectedDate={selectedDate}
              onSelectDate={setSelectedDate}
              tenantName={currentTenant.name}
              openWeekdays={currentTenant.settings.open_weekdays}
              metrics={metrics}
              theme={theme}
              onCancel={handleCancelAppointment}
              onCopyLink={copyLink}
            />
          </TabsContent>

          <TabsContent value="services" className="mt-0">
            <Card className="overflow-hidden rounded-2xl border-admin-line/15 bg-admin-panel">
              <CardHeader className="flex flex-col gap-3 border-b border-admin-line/15 pb-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <CardTitle className="font-display text-xl font-semibold">Serviços e preços</CardTitle>
                  <CardDescription className="mt-1 text-xs">
                    Defina duração, valor e capacidade (individual ou turma).
                  </CardDescription>
                </div>

                <Dialog open={isServiceModalOpen} onOpenChange={setIsServiceModalOpen}>
                  <DialogTrigger asChild>
                    <Button size="sm" className="h-10 text-xs sm:h-9">
                      <Plus className="mr-1 h-4 w-4" />
                      Novo serviço
                    </Button>
                  </DialogTrigger>
                  <DialogContent data-theme={theme} className={cn('admin-shell max-w-md border-admin-line/15 bg-admin-panel text-admin-text', theme === 'dark' && 'dark')}>
                    <DialogHeader>
                      <DialogTitle className="font-display">Adicionar novo serviço / aula</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleCreateService} className="mt-2 space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="new-service-name" className="text-xs font-semibold">Nome do serviço</Label>
                        <Input
                          id="new-service-name"
                          name="service-name"
                          autoComplete="off"
                          placeholder="Ex: Corte masculino, aplicação gel, spinning…"
                          value={newServiceName}
                          onChange={(e) => setNewServiceName(e.target.value)}
                          required
                        />
                      </div>

                      <div className="grid grid-cols-3 gap-3">
                        <div className="space-y-1">
                          <Label htmlFor="new-service-price" className="text-xs">Preço (R$)</Label>
                          <Input id="new-service-price" name="service-price" type="number" inputMode="decimal" min={0} value={newServicePrice} onChange={(e) => setNewServicePrice(Number(e.target.value))} />
                        </div>
                        <div className="space-y-1">
                          <Label htmlFor="new-service-duration" className="text-xs">Duração (min)</Label>
                          <Input id="new-service-duration" name="service-duration" type="number" inputMode="numeric" min={5} step={5} value={newServiceDuration} onChange={(e) => setNewServiceDuration(Number(e.target.value))} />
                        </div>
                        <div className="space-y-1">
                          <Label htmlFor="new-service-capacity" className="text-xs">Vagas / slot</Label>
                          <Input id="new-service-capacity" name="service-capacity" type="number" inputMode="numeric" min={1} value={newServiceCapacity} onChange={(e) => setNewServiceCapacity(Number(e.target.value))} />
                        </div>
                      </div>

                      <p className="text-[11px] text-admin-muted">
                        * Use vagas = 1 para atendimentos individuais (manicures, barbearias). Use vagas &gt; 1 para turmas (academias, estúdios).
                      </p>

                      <Button type="submit" className="h-11 w-full font-semibold">Salvar serviço</Button>
                    </form>
                  </DialogContent>
                </Dialog>
              </CardHeader>

              <CardContent className="space-y-3 p-3 sm:p-4">
                {services.length === 0 ? (
                  <p className="py-8 text-center text-xs text-admin-muted">Nenhum serviço cadastrado.</p>
                ) : services.map((srv) => (
                  <div key={srv.id} className="flex items-start justify-between gap-3 rounded-xl border border-admin-line/10 bg-admin-bg/60 p-4">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="font-display text-sm font-semibold">{srv.name}</h4>
                        {srv.max_capacity > 1 && (
                          <Badge variant="secondary" className="bg-admin-accent/10 text-[10px] text-admin-accent">
                            {srv.max_capacity} vagas / turma
                          </Badge>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-admin-muted">
                        Preço: <span className="font-semibold text-admin-text">R$ {srv.price.toFixed(2).replace('.', ',')}</span>
                      </p>
                      <ServiceDurationField serviceId={srv.id} minutes={srv.duration_minutes} onSave={updateServiceDuration} />
                    </div>

                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-10 w-10 shrink-0 text-rose-400 hover:bg-rose-500/10"
                      aria-label={`Excluir ${srv.name}`}
                      onClick={async () => {
                        const linked = appointments.filter((a) => a.service_id === srv.id).length;
                        const linkedText = linked === 1
                          ? '1 agendamento vinculado também será excluído'
                          : `${linked} agendamentos vinculados também serão excluídos`;
                        const message = linked > 0
                          ? `Excluir o serviço "${srv.name}"? ${linkedText}.`
                          : `Excluir o serviço "${srv.name}"?`;

                        if (confirm(message)) {
                          try {
                            await deleteService(srv.id);
                            toast.success(linked > 0
                              ? `Serviço e ${linked} agendamento${linked > 1 ? 's' : ''} removidos`
                              : 'Serviço removido');
                          } catch (error) {
                            console.error('Unable to delete service:', error);
                            toast.error('Não foi possível remover o serviço. Tente novamente.');
                          }
                        }
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="team" className="mt-0">
            <Card className="overflow-hidden rounded-2xl border-admin-line/15 bg-admin-panel">
              <CardHeader className="flex flex-col gap-3 border-b border-admin-line/15 pb-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <CardTitle className="font-display text-xl font-semibold">Profissionais</CardTitle>
                  <CardDescription className="mt-1 text-xs">
                    Gerencie quem atende no seu estabelecimento (barbeiros, manicures, instrutores).
                  </CardDescription>
                </div>

                <Dialog open={isProModalOpen} onOpenChange={setIsProModalOpen}>
                  <DialogTrigger asChild>
                    <Button size="sm" className="h-10 text-xs sm:h-9">
                      <Plus className="mr-1 h-4 w-4" />
                      Adicionar profissional
                    </Button>
                  </DialogTrigger>
                  <DialogContent data-theme={theme} className={cn('admin-shell max-w-md border-admin-line/15 bg-admin-panel text-admin-text', theme === 'dark' && 'dark')}>
                    <DialogHeader>
                      <DialogTitle className="font-display">Adicionar membro da equipe</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleCreateProfessional} className="mt-2 space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="new-pro-name" className="text-xs font-semibold">Nome completo</Label>
                        <Input id="new-pro-name" name="professional-name" autoComplete="off" placeholder="Ex: Carlos Oliveira, Camila Rocha…" value={newProName} onChange={(e) => setNewProName(e.target.value)} required />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="new-pro-role" className="text-xs font-semibold">Cargo / especialidade</Label>
                        <Input id="new-pro-role" name="professional-role" autoComplete="off" placeholder="Ex: Barbeiro sênior, nail designer, coach…" value={newProRole} onChange={(e) => setNewProRole(e.target.value)} />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="new-pro-phone" className="text-xs font-semibold">Telefone WhatsApp</Label>
                        <Input id="new-pro-phone" name="professional-phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="(11) 99999-8888" value={newProPhone} onChange={(e) => setNewProPhone(e.target.value)} />
                      </div>
                      <Button type="submit" className="h-11 w-full font-semibold">Cadastrar profissional</Button>
                    </form>
                  </DialogContent>
                </Dialog>
              </CardHeader>

              <CardContent className="space-y-3 p-3 sm:p-4">
                {professionals.length === 0 ? (
                  <p className="py-8 text-center text-xs text-admin-muted">Nenhum profissional cadastrado.</p>
                ) : professionals.map((pro) => (
                  <div key={pro.id} className="flex items-center justify-between gap-3 rounded-xl border border-admin-line/10 bg-admin-bg/60 p-4">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-admin-accent/10 font-display text-sm font-semibold text-admin-accent">
                        {pro.name.charAt(0)}
                      </div>
                      <div className="min-w-0">
                        <h4 className="truncate font-display text-sm font-semibold">{pro.name}</h4>
                        <p className="truncate text-xs text-admin-muted">{pro.role}</p>
                        {pro.phone && <p className="truncate text-[11px] text-admin-muted">{pro.phone}</p>}
                      </div>
                    </div>

                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-10 w-10 shrink-0 text-rose-400 hover:bg-rose-500/10"
                      aria-label={`Remover ${pro.name}`}
                      onClick={async () => {
                        if (confirm(`Remover "${pro.name}" da equipe?`)) {
                          try {
                            await deleteProfessional(pro.id);
                            toast.success('Profissional removido');
                          } catch (error) {
                            console.error('Unable to delete professional:', error);
                            toast.error('Não foi possível remover o profissional. Tente novamente.');
                          }
                        }
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="hours" className="mt-0">
            <Card className="overflow-hidden rounded-2xl border-admin-line/15 bg-admin-panel">
              <CardHeader className="border-b border-admin-line/15 pb-4">
                <CardTitle className="font-display text-xl font-semibold">Modo da agenda e expediente</CardTitle>
                <CardDescription className="mt-1 text-xs">
                  Escolha como seus clientes agendam e defina os dias disponíveis. O padrão é por horário.
                </CardDescription>
              </CardHeader>

              <CardContent className="space-y-5 p-4 sm:p-5">
                <div className="space-y-2">
                  <Label className="text-xs font-semibold">Como seus clientes agendam?</Label>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <button
                      type="button"
                      aria-pressed={bookingMode === 'time'}
                      onClick={() => setBookingMode('time')}
                      className={`flex min-h-[76px] flex-col items-start gap-1 rounded-xl border p-3 text-left transition-colors ${
                        bookingMode === 'time'
                          ? 'border-admin-accent bg-admin-accent/10 ring-1 ring-admin-accent/40'
                          : 'border-admin-line/15 bg-admin-bg hover:border-admin-accent/50'
                      }`}
                    >
                      <span className="font-display text-xs font-bold">Por horário</span>
                      <span className="text-[11px] text-admin-muted">Cliente escolhe data e horário na grade.</span>
                    </button>
                    <button
                      type="button"
                      aria-pressed={bookingMode === 'day'}
                      onClick={() => setBookingMode('day')}
                      className={`flex min-h-[76px] flex-col items-start gap-1 rounded-xl border p-3 text-left transition-colors ${
                        bookingMode === 'day'
                          ? 'border-admin-accent bg-admin-accent/10 ring-1 ring-admin-accent/40'
                          : 'border-admin-line/15 bg-admin-bg hover:border-admin-accent/50'
                      }`}
                    >
                      <span className="font-display text-xs font-bold">Por dia</span>
                      <span className="text-[11px] text-admin-muted">Cliente escolhe só a data; cada serviço tem vagas por dia.</span>
                    </button>
                  </div>
                  {bookingMode === 'day' && (
                    <p className="rounded-lg bg-admin-accent/10 p-2.5 text-[11px] text-admin-accent">
                      No modo por dia não há grade de horários, almoço ou agendamentos que atravessam dias.
                    </p>
                  )}
                </div>

                <div className={`grid grid-cols-2 gap-3 sm:grid-cols-4 ${bookingMode === 'day' ? 'hidden' : ''}`}>
                  <div className="space-y-1">
                    <Label htmlFor="open-time" className="text-xs">Início do expediente</Label>
                    <Input id="open-time" type="time" className="h-10 bg-admin-bg" value={openTime} onChange={(e) => setOpenTime(e.target.value)} />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="close-time" className="text-xs">Fim do expediente</Label>
                    <Input id="close-time" type="time" className="h-10 bg-admin-bg" value={closeTime} onChange={(e) => setCloseTime(e.target.value)} />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="lunch-start" className="text-xs">Almoço início</Label>
                    <Input id="lunch-start" type="time" className="h-10 bg-admin-bg" value={lunchStart} onChange={(e) => setLunchStart(e.target.value)} />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="lunch-end" className="text-xs">Almoço fim</Label>
                    <Input id="lunch-end" type="time" className="h-10 bg-admin-bg" value={lunchEnd} onChange={(e) => setLunchEnd(e.target.value)} />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-xs text-admin-muted">Dias de atendimento</Label>
                  <div className="flex flex-wrap gap-2">
                    {DAYS.map((d) => {
                      const on = openWeekdays.includes(d.id);
                      return (
                        <Button
                          key={d.id}
                          type="button"
                          size="sm"
                          variant={on ? 'default' : 'outline'}
                          className="h-10 w-11 px-0 text-xs"
                          aria-pressed={on}
                          onClick={() => setOpenWeekdays((prev) =>
                            prev.includes(d.id) ? prev.filter((x) => x !== d.id) : [...prev, d.id].sort()
                          )}
                        >
                          {d.label}
                        </Button>
                      );
                    })}
                  </div>
                </div>

                <Button onClick={handleSaveSettings} className="h-11 font-semibold">
                  <Clock className="mr-1.5 h-4 w-4" />
                  Salvar alterações da agenda
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="settings" className="mt-0">
            <Card className="overflow-hidden rounded-2xl border-admin-line/15 bg-admin-panel">
              <CardHeader className="border-b border-admin-line/15 pb-4">
                <CardTitle className="font-display text-xl font-semibold">Configurações</CardTitle>
                <CardDescription className="mt-1 text-xs">
                  Altere nome exibido, WhatsApp de contato, bio e logo do seu negócio.
                </CardDescription>
              </CardHeader>

              <CardContent className="space-y-4 p-4 sm:p-5">
                <div className="space-y-2">
                  <Label htmlFor="biz-name" className="text-xs font-semibold">Nome do estabelecimento</Label>
                  <Input id="biz-name" name="business-name" autoComplete="organization" className="h-11" value={bizName} onChange={(e) => setBizName(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="biz-phone" className="text-xs font-semibold">WhatsApp para receber mensagens</Label>
                  <Input id="biz-phone" name="business-phone" type="tel" inputMode="tel" autoComplete="tel" className="h-11" value={bizPhone} onChange={(e) => setBizPhone(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="biz-bio" className="text-xs font-semibold">Descrição / bio</Label>
                  <Input id="biz-bio" name="business-bio" autoComplete="off" className="h-11" value={bizBio} onChange={(e) => setBizBio(e.target.value)} placeholder="Ex: Cortes clássicos, manicure de alto padrão…" />
                </div>

                {!demoMode && (
                  <TenantLogoField
                    previewUrl={currentTenant.logo_url ?? null}
                    onSelect={handleSelectLogo}
                    onRemove={handleRemoveLogo}
                    disabled={isSavingLogo}
                    busy={isSavingLogo}
                  />
                )}

                <Button onClick={handleSaveCompanyInfo} className="h-11 w-full font-semibold sm:w-auto">
                  <Settings className="mr-1.5 h-4 w-4" />
                  Salvar informações
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
            </div>
          </div>
          <AdminTabsNav value={tab} onChange={setTab} />
        </Tabs>
        </div>

        <p className="flex items-center justify-center gap-1.5 pb-2 text-center text-[11px] text-admin-muted">
          <Scissors className="h-3 w-3" aria-hidden="true" />
          <Users className="h-3 w-3" aria-hidden="true" />
          agendaresolvida · Seu negócio no ritmo certo.
        </p>
      </main>
    </div>
  );
};

export default AdminDashboard;
