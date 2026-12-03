import { useEffect, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import * as AccordionPrimitive from '@radix-ui/react-accordion';
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  CalendarDays,
  Check,
  Clock3,
  CreditCard,
  Mail,
  Menu,
  MessageCircle,
  Palette,
  Plus,
  Scissors,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { BILLING_PLANS, formatBRL, TRIAL_DAYS } from '@/lib/billing';
import { siteContact, whatsappUrl } from '@/config/contact';
import { brand } from '@/config/brand';
import {
  demoNote,
  faqs,
  features,
  guarantees,
  navLinks,
  personalizationExamples,
  planExtras,
  segments,
  steps,
} from '@/config/landing';
import { BookingDemo } from '@/components/landing/BookingDemo';
import { BrandMark } from '@/components/landing/BrandMark';
import { ProductPreview } from '@/components/landing/ProductPreview';
import { Reveal } from '@/components/landing/Reveal';

const ctaPrimary =
  'group inline-flex items-center justify-center gap-2.5 rounded-[10px] bg-lp-champagne px-6 py-3.5 text-sm font-semibold text-lp-charcoal transition-all duration-300 hover:bg-[#ddc397] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lp-champagne focus-visible:ring-offset-2 focus-visible:ring-offset-lp-charcoal';

const ctaOnDark =
  'inline-flex items-center justify-center gap-2.5 rounded-[10px] border border-lp-offwhite/20 px-6 py-3.5 text-sm font-semibold text-lp-offwhite transition-colors duration-300 hover:border-lp-champagne/60 hover:text-lp-champagne focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lp-champagne focus-visible:ring-offset-2 focus-visible:ring-offset-lp-charcoal';

const ctaDark =
  'group inline-flex items-center justify-center gap-2.5 rounded-[10px] bg-lp-charcoal px-6 py-3.5 text-sm font-semibold text-lp-offwhite transition-all duration-300 hover:bg-lp-graphite focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lp-charcoal focus-visible:ring-offset-2 focus-visible:ring-offset-lp-offwhite';

const ctaOutline =
  'inline-flex items-center justify-center gap-2.5 rounded-[10px] border border-lp-charcoal/15 px-6 py-3.5 text-sm font-semibold text-lp-charcoal transition-colors duration-300 hover:border-lp-charcoal/40 hover:bg-lp-charcoal/[0.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lp-charcoal focus-visible:ring-offset-2 focus-visible:ring-offset-lp-offwhite';

const featureIcons = {
  calendar: CalendarDays,
  clock: Clock3,
  services: Scissors,
  team: Users,
  palette: Palette,
  chart: BarChart3,
} as const;

const SectionLabel = ({
  children,
  tone = 'onLight',
}: {
  children: ReactNode;
  tone?: 'onLight' | 'onDark';
}) => (
  <p
    className={cn(
      'flex items-center gap-2.5 text-[10px] font-semibold uppercase tracking-[0.24em]',
      tone === 'onDark' ? 'text-lp-champagne' : 'text-lp-champagne-ink',
    )}
  >
    <span
      aria-hidden="true"
      className={cn('h-px w-7', tone === 'onDark' ? 'bg-lp-champagne/60' : 'bg-lp-champagne-ink/60')}
    />
    {children}
  </p>
);

export const LandingPage = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeExampleId, setActiveExampleId] = useState(personalizationExamples[0].id);

  const activeExample =
    personalizationExamples.find((example) => example.id === activeExampleId) ??
    personalizationExamples[0];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileOpen(false);
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileOpen]);

  return (
    <div className="landing min-h-screen overflow-x-clip">
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-lp-champagne focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-lp-charcoal"
      >
        Pular para o conteúdo
      </a>

      <header
        className={cn(
          'sticky top-0 z-50 border-b transition-colors duration-300',
          scrolled || mobileOpen
            ? 'border-lp-offwhite/10 bg-lp-charcoal/95 backdrop-blur-xl'
            : 'border-transparent bg-lp-charcoal',
        )}
      >
        <div className="mx-auto flex h-[72px] max-w-[1240px] items-center justify-between gap-3 px-5 sm:px-8">
          <Link
            to="/"
            className="shrink-0 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lp-champagne focus-visible:ring-offset-4 focus-visible:ring-offset-lp-charcoal"
          >
            <BrandMark />
          </Link>

          <nav className="hidden items-center gap-8 lg:flex" aria-label="Navegação principal">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-[13px] font-medium text-lp-offwhite/65 transition-colors hover:text-lp-champagne focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lp-champagne focus-visible:ring-offset-4 focus-visible:ring-offset-lp-charcoal"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <Link
              to="/login?force=1"
              className="hidden rounded-[10px] px-3 py-2 text-[13px] font-medium text-lp-offwhite/65 transition-colors hover:text-lp-offwhite focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lp-champagne md:inline-flex"
            >
              Entrar na minha conta
            </Link>
            <Link
              to="/onboarding"
              className="hidden shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-[10px] bg-lp-champagne px-3.5 py-3 text-[13px] font-semibold text-lp-charcoal transition-colors hover:bg-[#ddc397] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lp-champagne focus-visible:ring-offset-2 focus-visible:ring-offset-lp-charcoal sm:inline-flex sm:px-5"
            >
              <span className="sm:hidden">Criar agenda</span>
              <span className="hidden sm:inline">Criar minha agenda</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen((open) => !open)}
              aria-expanded={mobileOpen}
              aria-controls="menu-mobile"
              aria-label={mobileOpen ? 'Fechar menu' : 'Abrir menu'}
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] border border-lp-offwhite/15 text-lp-offwhite transition-colors hover:border-lp-champagne/50 hover:text-lp-champagne focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lp-champagne lg:hidden"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div
            id="menu-mobile"
            className="max-h-[calc(100dvh-72px)] overflow-y-auto border-t border-lp-offwhite/10 bg-lp-charcoal lg:hidden"
          >
            <div className="mx-auto max-w-[1240px] px-5 py-6 sm:px-8">
              <nav aria-label="Navegação mobile">
                {navLinks.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-between border-b border-lp-offwhite/10 py-4 font-serif text-2xl text-lp-offwhite transition-colors hover:text-lp-champagne"
                  >
                    {link.label}
                    <ArrowUpRight className="h-4 w-4 text-lp-champagne" aria-hidden="true" />
                  </a>
                ))}
              </nav>

              <div className="mt-6 grid gap-2.5">
                <Link
                  to="/onboarding"
                  onClick={() => setMobileOpen(false)}
                  className={cn(ctaPrimary, 'w-full ring-offset-lp-charcoal')}
                >
                  Criar minha agenda
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  to="/login?force=1"
                  onClick={() => setMobileOpen(false)}
                  className={cn(ctaOnDark, 'w-full ring-offset-lp-charcoal')}
                >
                  Entrar na minha conta
                </Link>
              </div>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex items-center gap-2 text-xs text-lp-offwhite/60 transition-colors hover:text-lp-champagne"
              >
                <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                Falar com a {brand.name} no WhatsApp
              </a>
            </div>
          </div>
        )}
      </header>

      <main id="conteudo">
        {/* Hero */}
        <section
          id="inicio"
          className="lp-grain relative overflow-hidden bg-lp-charcoal pb-14 pt-8 sm:pb-24 sm:pt-16 lg:pb-28 lg:pt-20"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-48 -top-48 h-[34rem] w-[34rem] rounded-full bg-lp-champagne/[0.055] blur-3xl"
          />

          <div className="relative z-10 mx-auto grid max-w-[1240px] gap-8 px-5 sm:gap-12 sm:px-8 lg:grid-cols-[1.06fr_0.94fr] lg:items-center lg:gap-12">
            <div className="min-w-0">
              <SectionLabel tone="onDark">Agendamento online para negócios de serviço</SectionLabel>

              <h1 className="lp-hero-in mt-5 font-serif text-[clamp(2.25rem,7.2vw,3.75rem)] leading-[1] tracking-[-0.02em] text-lp-offwhite [text-wrap:balance] lg:text-[clamp(2.9rem,4.2vw,3.4rem)] xl:text-[3.75rem]">
                Seu negócio no ritmo certo.
                <span className="mt-1 block italic text-lp-champagne">
                  Seus clientes no horário deles.
                </span>
              </h1>

              <p className="lp-hero-in mt-5 max-w-[34rem] text-[15px] leading-relaxed text-lp-offwhite/65 sm:text-base">
                Uma experiência simples para seus clientes agendarem. Mais organização para você
                administrar seu negócio.
              </p>

              <div className="lp-hero-in mt-6 flex flex-col gap-3 sm:flex-row">
                <Link to="/onboarding" className={ctaPrimary}>
                  Criar minha agenda
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </Link>
                <a href="#demonstracoes" className={ctaOnDark}>
                  Explorar demonstrações
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>

              <ul className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2.5 text-[12px] font-medium text-lp-offwhite/55">
                {[`${TRIAL_DAYS} dias grátis`, 'Sem instalação', 'Suporte no WhatsApp'].map(
                  (item) => (
                    <li key={item} className="flex items-center gap-1.5">
                      <Check className="h-3.5 w-3.5 text-lp-champagne" aria-hidden="true" />
                      {item}
                    </li>
                  ),
                )}
              </ul>

              <p className="mt-6 max-w-lg text-[11px] uppercase tracking-[0.12em] text-lp-offwhite/55">
                Para barbearias, salões, estúdios de beleza, academias e prestadores de serviço.
              </p>
            </div>

            <div className="lp-hero-in-late relative mx-auto w-full min-w-0 max-w-[470px] lg:max-w-none">
              <div
                aria-hidden="true"
                className="absolute -inset-2.5 rounded-[22px] border border-lp-champagne/15 sm:-inset-3.5"
              />
              <span className="absolute -top-3 left-4 z-20 inline-flex items-center gap-1.5 rounded-full border border-lp-champagne/40 bg-lp-charcoal px-3 py-1 text-[9px] font-semibold uppercase tracking-[0.16em] text-lp-champagne shadow-lg sm:left-6">
                <span className="h-1.5 w-1.5 rounded-full bg-lp-champagne" aria-hidden="true" />
                Demonstração interativa
              </span>

              <div className="relative">
                <BookingDemo />
              </div>

              <div className="mt-4 flex flex-col gap-2 text-[11px] text-lp-offwhite/60 sm:flex-row sm:items-center sm:justify-between">
                <span>Página pública · Barbearia Vintage Club</span>
                <a
                  href="/barbearia-vintage"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-lp-champagne transition-colors hover:text-lp-offwhite"
                >
                  Abrir agenda real
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Garantias */}
        <section className="border-b border-lp-line/60 bg-lp-offwhite">
          <div className="mx-auto grid max-w-[1240px] grid-cols-2 gap-x-5 gap-y-5 px-5 py-7 sm:px-8 lg:grid-cols-4">
            {guarantees.map((item) => (
              <div key={item.title} className="flex items-start gap-2.5">
                <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border border-lp-champagne-ink/25 bg-lp-champagne/15 text-lp-champagne-ink">
                  <Check className="h-3 w-3" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-[12px] font-semibold text-lp-charcoal">{item.title}</p>
                  <p className="mt-0.5 text-[11px] leading-snug text-lp-charcoal/65">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Demonstrações */}
        <section id="demonstracoes" className="bg-lp-offwhite py-20 sm:py-24 lg:py-28">
          <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
            <Reveal>
              <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
                <div className="max-w-2xl">
                  <SectionLabel>Demonstrações reais</SectionLabel>
                  <h2 className="mt-5 font-serif text-[clamp(2.4rem,6vw,4.1rem)] leading-[0.98] tracking-[-0.02em] text-lp-charcoal">
                    Uma plataforma.
                    <span className="mt-1 block italic text-lp-champagne-ink">
                      Três ritmos de atendimento.
                    </span>
                  </h2>
                </div>
                <p className="max-w-sm text-sm leading-relaxed text-lp-charcoal/65 lg:pb-1">
                  Abra a página pública de cada negócio e percorra o mesmo caminho que o cliente
                  percorre para agendar.
                </p>
              </div>
            </Reveal>

            <div className="mt-10 grid gap-4 lg:grid-cols-12">
              {segments.map((segment, index) => (
                <Reveal
                  key={segment.id}
                  delay={index * 70}
                  className={cn(
                    'group relative',
                    segment.featured
                      ? 'lg:col-span-7 lg:row-span-2'
                      : 'lg:col-span-5',
                  )}
                >
                  <a
                    href={`/${segment.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={cn(
                      'relative flex h-full flex-col justify-end overflow-hidden rounded-2xl bg-lp-charcoal p-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lp-champagne focus-visible:ring-offset-2 sm:p-7',
                      segment.featured ? 'min-h-[420px] lg:min-h-[552px]' : 'min-h-[248px]',
                    )}
                  >
                    <img
                      src={segment.image}
                      alt={segment.imageAlt}
                      width={900}
                      height={600}
                      loading="lazy"
                      className="absolute inset-0 h-full w-full object-cover opacity-75 transition-transform duration-700 ease-out group-hover:scale-[1.035]"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-lp-charcoal via-lp-charcoal/45 to-lp-charcoal/5"
                    />

                    <div className="relative">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-lp-offwhite/20 bg-lp-charcoal/30 px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.16em] text-lp-offwhite/75 backdrop-blur-sm">
                        {segment.category}
                      </span>
                      <h3
                        className={cn(
                          'mt-3 font-serif leading-[1.02] text-lp-offwhite',
                          segment.featured
                            ? 'text-[clamp(2.2rem,5vw,3.4rem)]'
                            : 'text-[clamp(1.75rem,3vw,2.2rem)]',
                        )}
                      >
                        {segment.name}
                      </h3>
                      <p
                        className={cn(
                          'mt-2 max-w-md text-[13px] leading-relaxed text-lp-offwhite/60',
                          !segment.featured && 'line-clamp-2',
                        )}
                      >
                        {segment.description}
                      </p>

                      <div className="mt-5 flex items-center justify-between gap-4 border-t border-lp-offwhite/15 pt-4">
                        <div className="min-w-0">
                          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-lp-champagne">
                            {segment.highlight}
                          </p>
                          <p className="mt-0.5 truncate text-[10px] text-lp-offwhite/60">
                            {segment.meta}
                          </p>
                        </div>
                        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-lp-offwhite/25 text-lp-offwhite transition-colors group-hover:border-lp-champagne group-hover:bg-lp-champagne group-hover:text-lp-charcoal">
                          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                        </span>
                      </div>
                    </div>
                  </a>
                </Reveal>
              ))}
            </div>

            <Reveal>
              <p className="mt-5 text-[11px] text-lp-charcoal/65">{demoNote}</p>
            </Reveal>
          </div>
        </section>

        {/* Sobre */}
        <section id="sobre" className="border-y border-lp-line/60 bg-lp-paper py-16 sm:py-20">
          <div className="mx-auto grid max-w-[1240px] gap-8 px-5 sm:px-8 lg:grid-cols-[0.3fr_1fr] lg:gap-16">
            <Reveal>
              <SectionLabel>Sobre a {brand.name}</SectionLabel>
            </Reveal>
            <Reveal delay={80}>
              <blockquote className="font-serif text-[clamp(1.9rem,4vw,3rem)] leading-[1.08] tracking-[-0.015em] text-lp-charcoal [text-wrap:balance]">
                “Agendamento não deveria ser uma conversa infinita. Deveria ser o caminho mais
                curto entre o cliente e o melhor horário.”
              </blockquote>
              <p className="mt-6 max-w-2xl text-sm leading-relaxed text-lp-charcoal/65">
                A {brand.name} reúne a página pública, a agenda, a equipe e os indicadores do
                negócio em uma experiência sóbria, feita para quem vive de atendimento. Sem ruído,
                sem planilha paralela.
              </p>
            </Reveal>
          </div>
        </section>

        {/* Recursos */}
        <section id="recursos" className="bg-lp-charcoal py-20 text-lp-offwhite sm:py-24 lg:py-28">
          <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
            <Reveal>
              <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
                <div className="max-w-2xl">
                  <SectionLabel tone="onDark">Recursos</SectionLabel>
                  <h2 className="mt-5 font-serif text-[clamp(2.4rem,6vw,4.1rem)] leading-[0.98] tracking-[-0.02em] text-lp-offwhite">
                    O que sustenta
                    <span className="mt-1 block italic text-lp-champagne">a sua agenda.</span>
                  </h2>
                </div>
                <p className="max-w-sm text-sm leading-relaxed text-lp-offwhite/60 lg:pb-1">
                  Recursos reais do produto para manter o dia organizado — do cadastro do serviço ao
                  acompanhamento do faturamento.
                </p>
              </div>
            </Reveal>

            <div className="mt-12 grid gap-10 lg:grid-cols-[1.02fr_0.98fr] lg:items-start lg:gap-12">
              <Reveal className="order-2 grid min-w-0 gap-x-7 gap-y-8 sm:grid-cols-2 lg:order-1">
                {features.map((feature) => {
                  const Icon = featureIcons[feature.icon];
                  return (
                    <div key={feature.title} className="border-t border-lp-offwhite/10 pt-5">
                      <span className="grid h-9 w-9 place-items-center rounded-[9px] border border-lp-champagne/25 bg-lp-champagne/[0.07] text-lp-champagne">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <h3 className="mt-4 font-display text-[15px] font-semibold tracking-tight text-lp-offwhite">
                        {feature.title}
                      </h3>
                      <p className="mt-2 text-[12px] leading-relaxed text-lp-offwhite/60">
                        {feature.description}
                      </p>
                    </div>
                  );
                })}
              </Reveal>

              <Reveal delay={100} className="order-1 min-w-0 lg:order-2 lg:sticky lg:top-24">
                <ProductPreview />
              </Reveal>
            </div>
          </div>
        </section>

        {/* Como funciona */}
        <section id="como-funciona" className="bg-lp-offwhite py-20 sm:py-24 lg:py-28">
          <div className="mx-auto grid max-w-[1240px] gap-12 px-5 sm:px-8 lg:grid-cols-[0.82fr_1.18fr] lg:gap-20">
            <Reveal>
              <SectionLabel>Como funciona</SectionLabel>
              <h2 className="mt-5 font-serif text-[clamp(2.4rem,5.6vw,3.8rem)] leading-[0.98] tracking-[-0.02em] text-lp-charcoal">
                Do cadastro ao
                <span className="block italic text-lp-champagne-ink">primeiro agendamento.</span>
              </h2>
              <p className="mt-5 max-w-md text-sm leading-relaxed text-lp-charcoal/65">
                Sem instalação, sem treinamento longo e sem conhecimento técnico. Você configura uma
                vez e compartilha o link.
              </p>
              <Link to="/onboarding" className={cn(ctaDark, 'mt-7')}>
                Criar minha agenda
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
            </Reveal>

            <div>
              {steps.map((step, index) => (
                <Reveal key={step.number} delay={index * 80}>
                  <div className="grid grid-cols-[auto_1fr] gap-5 border-t border-lp-line/70 py-7 last:border-b last:border-lp-line/70 sm:gap-8">
                    <span className="font-serif text-[2.6rem] leading-none text-lp-champagne-ink/70 sm:text-[3.2rem]">
                      {step.number}
                    </span>
                    <div>
                      <h3 className="font-display text-lg font-semibold tracking-tight text-lp-charcoal">
                        {step.title}
                      </h3>
                      <p className="mt-2 max-w-lg text-sm leading-relaxed text-lp-charcoal/65">
                        {step.description}
                      </p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* Personalização */}
        <section id="personalizacao" className="bg-lp-graphite py-20 text-lp-offwhite sm:py-24 lg:py-28">
          <div className="mx-auto grid max-w-[1240px] gap-12 px-5 sm:px-8 lg:grid-cols-[0.95fr_1.05fr] lg:items-center lg:gap-16">
            <Reveal className="min-w-0">
              <SectionLabel tone="onDark">Personalização</SectionLabel>
              <h2 className="mt-5 font-serif text-[clamp(2.3rem,5.4vw,3.7rem)] leading-[1] tracking-[-0.02em] text-lp-offwhite">
                A mesma agenda.
                <span className="block italic text-lp-champagne">A identidade do seu negócio.</span>
              </h2>
              <p className="mt-5 max-w-md text-sm leading-relaxed text-lp-offwhite/55">
                O cliente reconhece o seu estabelecimento antes de escolher o horário. Nome, logotipo
                e cor de destaque fazem parte da página pública.
              </p>

              <ul className="mt-7 space-y-3">
                {[
                  'Logotipo e nome do estabelecimento',
                  'Cor de destaque na página pública',
                  'Serviços, duração e preços',
                  'Endereço e informações de contato',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-lp-offwhite/65">
                    <span className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full border border-lp-champagne/40 text-lp-champagne">
                      <Check className="h-2.5 w-2.5" aria-hidden="true" />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>

              <a
                href="#demonstracoes"
                className="mt-7 inline-flex items-center gap-1.5 text-sm font-semibold text-lp-champagne transition-colors hover:text-lp-offwhite"
              >
                Ver todas as demonstrações
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </Reveal>

            <Reveal delay={100} className="min-w-0">
              <div
                className="flex gap-2 overflow-x-auto pb-1 lp-scrollbar-none"
                role="group"
                aria-label="Escolher exemplo de personalização"
              >
                {personalizationExamples.map((example) => {
                  const isActive = example.id === activeExampleId;
                  return (
                    <button
                      key={example.id}
                      type="button"
                      onClick={() => setActiveExampleId(example.id)}
                      aria-pressed={isActive}
                      className={cn(
                        'min-h-[40px] shrink-0 rounded-full border px-4 py-2.5 text-xs font-semibold transition-colors',
                        isActive
                          ? 'border-lp-champagne bg-lp-champagne text-lp-charcoal'
                          : 'border-lp-offwhite/15 text-lp-offwhite/60 hover:border-lp-offwhite/35 hover:text-lp-offwhite',
                      )}
                    >
                      {example.segment}
                    </button>
                  );
                })}
              </div>

              <div className="mt-4 rounded-2xl border border-lp-offwhite/10 bg-lp-offwhite p-5 text-lp-charcoal shadow-[0_30px_70px_-40px_rgba(0,0,0,0.9)] sm:p-6">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className="grid h-12 w-12 shrink-0 place-items-center rounded-full border font-serif text-lg"
                      style={{
                        color: '#171714',
                        borderColor: `${activeExample.accent}40`,
                        backgroundColor: `${activeExample.accent}14`,
                      }}
                    >
                      {activeExample.initials}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-serif text-xl leading-tight">
                        {activeExample.name}
                      </p>
                      <p className="mt-0.5 truncate text-[11px] text-lp-charcoal/65">
                        {activeExample.bio}
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 rounded-full border border-lp-charcoal/10 px-2 py-1 text-[8px] font-semibold uppercase tracking-[0.14em] text-lp-charcoal/65">
                    Exemplo
                  </span>
                </div>

                <div className="mt-4 divide-y divide-lp-charcoal/10 border-y border-lp-charcoal/10">
                  {activeExample.services.map((service) => (
                    <div
                      key={service.name}
                      className="flex items-center justify-between gap-3 py-2.5"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-[12px] font-semibold">{service.name}</p>
                        <p className="mt-0.5 text-[10px] text-lp-charcoal/65">
                          {service.duration} min
                        </p>
                      </div>
                      <span className="shrink-0 text-[12px] font-semibold">
                        {formatBRL(service.price * 100)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-4 flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-2 text-[10px] text-lp-charcoal/65">
                    <span
                      className="h-3 w-3 rounded-full border border-lp-charcoal/10"
                      style={{ backgroundColor: activeExample.accent }}
                      aria-hidden="true"
                    />
                    Cor de destaque
                  </span>
                  <a
                    href={`/${activeExample.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-lp-charcoal transition-colors hover:text-lp-champagne-ink"
                  >
                    Abrir página real
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>

              <p className="mt-3 text-[10px] leading-relaxed text-lp-offwhite/55">
                Exemplo de identidade com dados das páginas de demonstração. Cada estabelecimento
                mantém suas próprias informações.
              </p>
            </Reveal>
          </div>
        </section>

        {/* Planos */}
        <section id="planos" className="bg-lp-offwhite py-20 sm:py-24 lg:py-28">
          <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
            <Reveal>
              <div className="max-w-2xl">
                <SectionLabel>Planos</SectionLabel>
                <h2 className="mt-5 font-serif text-[clamp(2.4rem,6vw,4.1rem)] leading-[0.98] tracking-[-0.02em] text-lp-charcoal">
                  Um plano para
                  <span className="block italic text-lp-champagne-ink">cada momento.</span>
                </h2>
                <p className="mt-5 text-sm leading-relaxed text-lp-charcoal/65">
                  Comece sozinho e cresça sem trocar de sistema. Todos os planos incluem{' '}
                  {TRIAL_DAYS} dias grátis para testar.
                </p>
              </div>
            </Reveal>

            <div className="mt-10 grid gap-4 lg:grid-cols-3">
              {BILLING_PLANS.map((plan, index) => {
                const isHighlighted = plan.id === 'pro';
                const extras = planExtras[plan.id] ?? plan.highlights;

                return (
                  <Reveal key={plan.id} delay={index * 70}>
                    <div
                      className={cn(
                        'flex h-full flex-col rounded-2xl border p-6 sm:p-7',
                        isHighlighted
                          ? 'border-lp-champagne/35 bg-lp-charcoal text-lp-offwhite'
                          : 'border-lp-line bg-lp-paper/45 text-lp-charcoal',
                      )}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h3
                            className={cn(
                              'font-display text-[15px] font-semibold tracking-tight',
                              isHighlighted ? 'text-lp-offwhite' : 'text-lp-charcoal',
                            )}
                          >
                            {plan.name}
                          </h3>
                          <p
                            className={cn(
                              'mt-1 min-h-[36px] text-[12px] leading-relaxed',
                              isHighlighted ? 'text-lp-offwhite/60' : 'text-lp-charcoal/65',
                            )}
                          >
                            {plan.description}
                          </p>
                        </div>
                        {isHighlighted && (
                          <span className="shrink-0 rounded-full border border-lp-champagne/35 bg-lp-champagne/10 px-2.5 py-1 text-[8px] font-semibold uppercase tracking-[0.12em] text-lp-champagne">
                            Equipes pequenas
                          </span>
                        )}
                      </div>

                      <p className="mt-5 flex items-baseline gap-1">
                        <span
                          className={cn(
                            'font-serif text-[2.8rem] leading-none tracking-[-0.02em]',
                            isHighlighted ? 'text-lp-champagne' : 'text-lp-charcoal',
                          )}
                        >
                          {formatBRL(plan.priceCents)}
                        </span>
                        <span
                          className={cn(
                            'text-[11px]',
                            isHighlighted ? 'text-lp-offwhite/60' : 'text-lp-charcoal/65',
                          )}
                        >
                          /mês
                        </span>
                      </p>

                      <ul
                        className={cn(
                          'mt-6 flex-1 space-y-2.5 text-[12px]',
                          isHighlighted ? 'text-lp-offwhite/65' : 'text-lp-charcoal/65',
                        )}
                      >
                        {extras.map((item) => (
                          <li key={item} className="flex items-start gap-2">
                            <Check
                              className={cn(
                                'mt-0.5 h-3.5 w-3.5 shrink-0',
                                isHighlighted ? 'text-lp-champagne' : 'text-lp-champagne-ink',
                              )}
                              aria-hidden="true"
                            />
                            {item}
                          </li>
                        ))}
                      </ul>

                      <Link
                        to="/onboarding"
                        className={cn(
                          'mt-6 inline-flex w-full items-center justify-center gap-2 rounded-[10px] px-4 py-3 text-[12px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lp-champagne focus-visible:ring-offset-2',
                          isHighlighted
                            ? 'bg-lp-champagne text-lp-charcoal hover:bg-[#ddc397] focus-visible:ring-offset-lp-charcoal'
                            : 'border border-lp-charcoal/15 text-lp-charcoal hover:border-lp-charcoal/40 hover:bg-lp-charcoal/[0.03] focus-visible:ring-offset-lp-offwhite',
                        )}
                      >
                        Começar {TRIAL_DAYS} dias grátis
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </Reveal>
                );
              })}
            </div>

            <Reveal>
              <div className="mt-6 flex flex-col gap-3 border-t border-lp-line/70 pt-5 sm:flex-row sm:items-center sm:justify-between">
                <p className="max-w-3xl text-[11px] leading-relaxed text-lp-charcoal/65">
                  O teste gratuito dura {TRIAL_DAYS} dias. A assinatura é mensal e o valor do plano
                  escolhido aparece no checkout antes da confirmação.
                </p>
                <span className="inline-flex shrink-0 items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-lp-charcoal/65">
                  <CreditCard className="h-3.5 w-3.5" aria-hidden="true" />
                  Pix ou cartão
                </span>
              </div>
            </Reveal>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="border-t border-lp-line/60 bg-lp-paper py-20 sm:py-24 lg:py-28">
          <div className="mx-auto grid max-w-[1240px] gap-10 px-5 sm:px-8 lg:grid-cols-[0.75fr_1.25fr] lg:gap-16">
            <Reveal>
              <SectionLabel>Perguntas frequentes</SectionLabel>
              <h2 className="mt-5 font-serif text-[clamp(2.3rem,5.4vw,3.7rem)] leading-[1] tracking-[-0.02em] text-lp-charcoal">
                Antes de
                <span className="block italic text-lp-champagne-ink">começar.</span>
              </h2>
              <p className="mt-5 max-w-sm text-sm leading-relaxed text-lp-charcoal/65">
                Se a sua dúvida não estiver aqui, fale diretamente com a {brand.name}.
              </p>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(ctaOutline, 'mt-6')}
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                Falar no WhatsApp
              </a>
            </Reveal>

            <Reveal delay={80}>
              <AccordionPrimitive.Root
                type="single"
                collapsible
                defaultValue="faq-0"
                className="border-t border-lp-line/70"
              >
                {faqs.map((faq, index) => (
                  <AccordionPrimitive.Item
                    key={faq.question}
                    value={`faq-${index}`}
                    className="border-b border-lp-line/70"
                  >
                    <AccordionPrimitive.Header>
                      <AccordionPrimitive.Trigger className="group flex w-full items-center justify-between gap-5 py-5 text-left transition-colors hover:text-lp-champagne-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lp-champagne-ink focus-visible:ring-offset-4 focus-visible:ring-offset-lp-paper">
                        <span className="text-[14px] font-semibold tracking-tight text-lp-charcoal transition-colors group-hover:text-lp-champagne-ink sm:text-[15px]">
                          {faq.question}
                        </span>
                        <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full border border-lp-charcoal/15 text-lp-charcoal/65 transition-transform duration-200 group-data-[state=open]:rotate-45 group-data-[state=open]:border-lp-champagne-ink/40 group-data-[state=open]:text-lp-champagne-ink">
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        </span>
                      </AccordionPrimitive.Trigger>
                    </AccordionPrimitive.Header>
                    <AccordionPrimitive.Content className="overflow-hidden data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down">
                      <p className="max-w-2xl pb-5 pr-9 text-[13px] leading-relaxed text-lp-charcoal/65">
                        {faq.answer}
                      </p>
                    </AccordionPrimitive.Content>
                  </AccordionPrimitive.Item>
                ))}
              </AccordionPrimitive.Root>
            </Reveal>
          </div>
        </section>

        {/* CTA final */}
        <section className="relative overflow-hidden bg-lp-charcoal py-16 text-lp-offwhite sm:py-20">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -right-6 top-1/2 -translate-y-1/2 select-none font-serif text-[16rem] leading-none text-lp-champagne/[0.035] sm:text-[24rem]"
          >
            A
          </span>

          <div className="relative z-10 mx-auto flex max-w-[1240px] flex-col gap-8 px-5 sm:px-8 lg:flex-row lg:items-end lg:justify-between">
            <Reveal>
              <div className="max-w-2xl">
                <SectionLabel tone="onDark">Comece hoje</SectionLabel>
                <h2 className="mt-5 font-serif text-[clamp(2.5rem,6.4vw,4.4rem)] leading-[0.96] tracking-[-0.02em] text-lp-offwhite">
                  Sua agenda pode
                  <span className="block italic text-lp-champagne">estar no ar hoje.</span>
                </h2>
                <p className="mt-4 max-w-xl text-sm leading-relaxed text-lp-offwhite/60">
                  Crie sua conta, cadastre seus serviços e compartilhe o link. Os {TRIAL_DAYS}{' '}
                  primeiros dias são grátis.
                </p>
              </div>
            </Reveal>

            <Reveal delay={80}>
              <div className="flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
                <Link to="/onboarding" className={ctaPrimary}>
                  Criar minha agenda
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </Link>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={ctaOnDark}
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  Falar no WhatsApp
                </a>
              </div>
              <p className="mt-4 flex items-center gap-1.5 text-[10px] text-lp-offwhite/55">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                Comece com {TRIAL_DAYS} dias grátis · sem instalação
              </p>
            </Reveal>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-lp-offwhite/10 bg-lp-charcoal pb-8 pt-16 text-lp-offwhite">
        <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.35fr_0.8fr_0.9fr_0.8fr]">
            <div>
              <Link
                to="/"
                className="inline-flex rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lp-champagne focus-visible:ring-offset-4 focus-visible:ring-offset-lp-charcoal"
              >
                <BrandMark />
              </Link>
              <p className="mt-4 max-w-xs text-[12px] leading-relaxed text-lp-offwhite/60">
                {brand.description}
              </p>
              <a
                href={brand.siteUrl}
                className="mt-4 inline-flex items-center gap-1.5 text-[11px] text-lp-offwhite/60 transition-colors hover:text-lp-champagne"
              >
                {brand.domain}
                <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
              </a>
            </div>

            <div>
              <p className="text-[9px] font-semibold uppercase tracking-[0.24em] text-lp-champagne">
                Plataforma
              </p>
              <ul className="mt-4 space-y-2.5 text-[12px] text-lp-offwhite/55">
                <li>
                  <a href="#demonstracoes" className="transition-colors hover:text-lp-offwhite">
                    Demonstrações
                  </a>
                </li>
                <li>
                  <a href="#recursos" className="transition-colors hover:text-lp-offwhite">
                    Recursos
                  </a>
                </li>
                <li>
                  <a href="#como-funciona" className="transition-colors hover:text-lp-offwhite">
                    Como funciona
                  </a>
                </li>
                <li>
                  <a href="#planos" className="transition-colors hover:text-lp-offwhite">
                    Planos
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <p className="text-[9px] font-semibold uppercase tracking-[0.24em] text-lp-champagne">
                Atendimento
              </p>
              <ul className="mt-4 space-y-2.5 text-[12px] text-lp-offwhite/55">
                <li>
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 transition-colors hover:text-lp-offwhite"
                  >
                    <MessageCircle className="h-3.5 w-3.5 text-lp-champagne" aria-hidden="true" />
                    {siteContact.whatsapp.display}
                  </a>
                </li>
                <li>
                  <a
                    href={`mailto:${siteContact.email}`}
                    className="inline-flex items-center gap-2 transition-colors hover:text-lp-offwhite"
                  >
                    <Mail className="h-3.5 w-3.5 text-lp-champagne" aria-hidden="true" />
                    {siteContact.email}
                  </a>
                </li>
                <li>
                  <Link
                    to="/login?force=1"
                    className="transition-colors hover:text-lp-offwhite"
                  >
                    Entrar na minha conta
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <p className="text-[9px] font-semibold uppercase tracking-[0.24em] text-lp-champagne">
                Institucional
              </p>
              <ul className="mt-4 space-y-2.5 text-[12px] text-lp-offwhite/55">
                <li>
                  <a href="#sobre" className="transition-colors hover:text-lp-offwhite">
                    Sobre a {brand.name}
                  </a>
                </li>
                <li>
                  <a
                    href={`mailto:${siteContact.email}`}
                    className="transition-colors hover:text-lp-offwhite"
                  >
                    Contato institucional
                  </a>
                </li>
                <li>
                  <a href="#faq" className="transition-colors hover:text-lp-offwhite">
                    Dúvidas frequentes
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-12 flex flex-col gap-3 border-t border-lp-offwhite/10 pt-6 text-[10px] text-lp-offwhite/55 sm:flex-row sm:items-center sm:justify-between">
            <p>
              © {new Date().getFullYear()} {brand.name}. Todos os direitos reservados.
            </p>
            <p className="max-w-xl sm:text-right">
              As páginas de agendamento pertencem a cada estabelecimento. Contatos e informações de
              atendimento são definidos por cada negócio cadastrado.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
