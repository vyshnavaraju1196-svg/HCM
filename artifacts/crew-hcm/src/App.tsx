import { useEffect, useRef, useState } from 'react';
import { QueryClient, QueryClientProvider, useQueryClient } from '@tanstack/react-query';
import { Link, Route, Switch, useLocation, Router as WouterRouter } from 'wouter';
import {
  Activity as ActivityIcon, AlertCircle, ArrowDownRight, ArrowUpRight, Bot, BriefcaseBusiness, CalendarDays,
  Check, ChevronDown, CircleHelp, Clock3, Filter, Gauge, LayoutDashboard, Loader2,
  Mail, MapPin, Menu, Moon, Plus, RefreshCw, Search, Settings2, Sparkles, Sun, Target, Upload, Users,
  UserRoundPlus, WandSparkles, X, Zap,
} from 'lucide-react';
import {
  getGetDashboardSummaryQueryKey, getListActivitiesQueryKey, getListCandidatesQueryKey, getListEmployeesQueryKey,
  getListJobsQueryKey, getListTasksQueryKey, useAssignTask, useAutoAssignTasks, useCreateCandidate, useCreateEmployee,
  useCreateJob, useCreateTask, useGetDashboardSummary, useListActivities, useListCandidates, useListEmployees,
  useListJobs, useListTasks, useScoreCandidate,
} from '@workspace/api-client-react';
import type { Activity, Candidate, DashboardSummary, Employee, JobRole, Task } from '@workspace/api-client-react';
import { ErrorBoundary } from '@/components/error-boundary';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import NotFound from '@/pages/not-found';

const queryClient = new QueryClient();

type IconType = typeof LayoutDashboard;
const nav = [
  { href: '/', label: 'Command center', icon: LayoutDashboard },
  { href: '/hiring', label: 'Hiring room', icon: BriefcaseBusiness },
  { href: '/people', label: 'People & capacity', icon: Users },
  { href: '/work', label: 'Work queue', icon: Target },
];

function useTheme() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('crew_theme');
      if (saved === 'dark' || saved === 'light') return saved;
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    return 'light';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('crew_theme', theme);
  }, [theme]);

  const toggle = () => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  return { theme, toggle };
}

const prettyDate = (value: string) => {
  if (!value) return 'No deadline';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
};

const initials = (name: string) => name.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase();

const toneClass = (tone = '') => {
  const t = tone.toLowerCase();
  if (t.includes('red') || t.includes('risk') || t.includes('attention')) return 'text-coral bg-coral/10 border-coral/20';
  if (t.includes('amber') || t.includes('watch')) return 'text-amber-600 dark:text-amber-400 bg-amber-500/10 border-amber-500/20';
  return 'text-teal bg-teal/10 border-teal/20';
};

const errorText = (error: unknown) => error instanceof Error ? error.message : 'Something went wrong. Try again.';

function Shell({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const [open, setOpen] = useState(false);
  const { theme, toggle } = useTheme();
  const pageName = nav.find((item) => item.href === location)?.label ?? 'Workspace settings';

  return (
    <div className="min-h-[100dvh] bg-background text-foreground transition-colors duration-200">
      {/* Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-[260px] flex-col border-r border-sidebar-border bg-sidebar px-4 py-5 text-sidebar-foreground lg:flex shadow-xl shadow-black/10">
        <Brand />

        <div className="mt-8 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-sidebar-foreground/45">
          Workspace
        </div>

        <nav className="mt-3 space-y-1.5">
          {nav.map((item) => (
            <NavItem key={item.href} {...item} active={location === item.href} />
          ))}
          <NavItem href="/settings" label="Settings" icon={Settings2} active={location === '/settings'} />
        </nav>

        {/* AI Agents Status Widget */}
        <div className="mt-auto rounded-2xl border border-sidebar-border bg-sidebar-accent/50 p-4 backdrop-blur-sm shadow-inner transition-all hover:border-sidebar-primary/40">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-teal opacity-75" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-teal" />
              </span>
              <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-teal">
                Agents Online
              </span>
            </div>
            <Sparkles className="h-3.5 w-3.5 text-accent animate-pulse" />
          </div>
          <p className="mt-2 text-xs leading-relaxed text-sidebar-foreground/70">
            Workforce copilot is continuously analyzing team load and talent pipeline.
          </p>
        </div>

        {/* User Card */}
        <div className="mt-3 flex items-center gap-3 rounded-xl border border-sidebar-border bg-sidebar-accent/30 p-2.5 transition-colors hover:bg-sidebar-accent/60">
          <Avatar name="Maya Chen" dark />
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-sidebar-foreground">Maya Chen</p>
            <p className="truncate text-[11px] text-sidebar-foreground/50">People Operations</p>
          </div>
          <ChevronDown className="h-3.5 w-3.5 text-sidebar-foreground/40" />
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="lg:pl-[260px]">
        {/* Top Header */}
        <header className="sticky top-0 z-10 flex h-[70px] items-center justify-between border-b border-border/80 bg-background/80 px-4 backdrop-blur-xl sm:px-8">
          <div className="flex items-center gap-3">
            <button
              className="rounded-xl border border-border p-2 text-foreground hover:bg-muted lg:hidden"
              onClick={() => setOpen(!open)}
              data-testid="button-toggle-menu"
              aria-label="Toggle menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                  Crew HCM
                </span>
                <span className="text-muted-foreground/40">/</span>
                <span className="text-xs font-bold text-foreground">{pageName}</span>
              </div>
              <div className="mt-0.5 hidden items-center gap-2 text-xs sm:flex">
                <span className="text-muted-foreground">Thursday, October 24, 2026</span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-teal/20 bg-teal/10 px-2 py-0.5 font-mono text-[10px] font-medium text-teal">
                  <span className="h-1.5 w-1.5 rounded-full bg-teal animate-pulse" />
                  Live workspace
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Theme Toggle Button */}
            <button
              onClick={toggle}
              className="inline-flex items-center justify-center rounded-xl border border-border bg-card p-2 text-foreground shadow-sm transition-all hover:border-primary/40 hover:bg-muted"
              title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4 text-amber-400" />
              ) : (
                <Moon className="h-4 w-4 text-slate-600" />
              )}
            </button>

            <button
              className="hidden items-center gap-2 rounded-xl border border-border bg-card px-3.5 py-2 text-xs font-semibold text-foreground shadow-sm transition-all hover:border-primary/40 hover:bg-muted sm:flex"
              data-testid="button-help"
            >
              <CircleHelp className="h-3.5 w-3.5 text-muted-foreground" />
              <span>Help center</span>
            </button>

            <Avatar name="Maya Chen" />
          </div>
        </header>

        {/* Mobile Navigation Drawer */}
        {open && (
          <div
            className="fixed inset-0 z-30 bg-black/60 backdrop-blur-sm lg:hidden animate-fade-in"
            onClick={() => setOpen(false)}
          >
            <div
              className="h-full w-[280px] bg-sidebar px-4 py-6 text-sidebar-foreground shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <Brand />
              <nav className="mt-8 space-y-1.5">
                {nav.map((item) => (
                  <NavItem key={item.href} {...item} active={location === item.href} onClick={() => setOpen(false)} />
                ))}
                <NavItem href="/settings" label="Settings" icon={Settings2} active={location === '/settings'} onClick={() => setOpen(false)} />
              </nav>
            </div>
          </div>
        )}

        {/* Page Content */}
        <main className="mx-auto max-w-[1560px] p-4 sm:p-8">{children}</main>
      </div>
    </div>
  );
}

function Brand() {
  return (
    <Link href="/" className="flex items-center gap-3 group" data-testid="link-brand">
      <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-primary via-indigo-600 to-primary text-primary-foreground shadow-md shadow-primary/25 transition-transform group-hover:scale-105">
        <span className="font-serif text-xl font-bold">C</span>
      </div>
      <div>
        <div className="font-serif text-xl font-bold tracking-tight text-sidebar-foreground">
          crew<span className="text-accent">.</span>
        </div>
        <div className="font-mono text-[9px] uppercase tracking-[0.22em] text-sidebar-foreground/45">
          Human Capital
        </div>
      </div>
    </Link>
  );
}

function NavItem({
  href,
  label,
  icon: Icon,
  active,
  onClick,
}: {
  href: string;
  label: string;
  icon: IconType;
  active: boolean;
  onClick?: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className={`group flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition-all duration-200 ${
        active
          ? 'bg-gradient-to-r from-primary to-primary/90 text-primary-foreground shadow-md shadow-primary/25 font-bold'
          : 'text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground'
      }`}
      data-testid={`link-nav-${label.toLowerCase().replaceAll(' ', '-')}`}
    >
      <Icon className={`h-4 w-4 transition-transform group-hover:scale-110 ${active ? 'text-primary-foreground' : 'text-sidebar-foreground/50'}`} />
      <span>{label}</span>
      {active && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-accent animate-pulse" />}
    </Link>
  );
}

function Avatar({ name, dark = false }: { name: string; dark?: boolean }) {
  return (
    <div
      className={`grid h-8 w-8 shrink-0 place-items-center rounded-xl text-[11px] font-bold shadow-sm transition-transform hover:scale-105 ${
        dark
          ? 'bg-gradient-to-br from-accent/90 to-amber-600 text-sidebar font-extrabold'
          : 'bg-gradient-to-br from-primary/15 to-primary/25 text-primary border border-primary/20'
      }`}
    >
      {initials(name)}
    </div>
  );
}

function PageTitle({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow: string;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div>
        <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-[10px] font-mono font-semibold uppercase tracking-[0.2em] text-primary">
          <span className="h-1.5 w-1.5 rounded-full bg-primary" />
          {eyebrow}
        </div>
        <h1 className="mt-2.5 font-serif text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          {title}
        </h1>
        <p className="mt-2 max-w-2xl text-xs sm:text-sm text-muted-foreground leading-relaxed">
          {description}
        </p>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

function Button({
  children,
  variant = 'primary',
  onClick,
  type = 'button',
  disabled = false,
  dataTestId,
}: {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  onClick?: () => void;
  type?: 'button' | 'submit';
  disabled?: boolean;
  dataTestId?: string;
}) {
  const styles = {
    primary:
      'bg-primary text-primary-foreground hover:bg-primary/90 shadow-md shadow-primary/20 hover:shadow-lg hover:shadow-primary/30 active:scale-[0.98]',
    secondary:
      'border border-border bg-card text-foreground hover:border-primary/50 hover:bg-muted/80 shadow-sm active:scale-[0.98]',
    ghost: 'text-muted-foreground hover:bg-muted hover:text-foreground active:scale-[0.98]',
    danger: 'border border-coral/30 text-coral hover:bg-coral/10 active:scale-[0.98]',
  };
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-50 ${styles[variant]}`}
      data-testid={dataTestId}
    >
      {children}
    </button>
  );
}

function Panel({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <section
      className={`rounded-2xl border border-border/80 bg-card shadow-[0_4px_20px_-4px_rgba(0,0,0,0.04),0_1px_3px_rgba(0,0,0,0.02)] transition-shadow duration-200 ${className}`}
    >
      {children}
    </section>
  );
}

function SectionHead({
  title,
  detail,
  action,
}: {
  title: string;
  detail?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between border-b border-border/80 px-6 py-4.5">
      <div>
        <h2 className="text-sm font-bold tracking-tight text-foreground">{title}</h2>
        {detail && <p className="mt-0.5 text-xs text-muted-foreground">{detail}</p>}
      </div>
      {action && <div>{action}</div>}
    </div>
  );
}

function LoadingPanel({ rows = 3 }: { rows?: number }) {
  return (
    <Panel className="p-6">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="mb-4 h-9 animate-pulse rounded-xl bg-muted/70 last:mb-0" />
      ))}
    </Panel>
  );
}

function QueryError({ message, retry }: { message: string; retry: () => void }) {
  return (
    <div className="flex items-center justify-between rounded-2xl border border-coral/30 bg-coral/5 p-4.5 text-sm text-coral shadow-sm">
      <span className="flex items-center gap-2.5 font-medium">
        <AlertCircle className="h-4 w-4" />
        {message}
      </span>
      <Button variant="danger" onClick={retry} dataTestId="button-retry">
        <RefreshCw className="h-3.5 w-3.5" /> Retry
      </Button>
    </div>
  );
}

function Empty({
  title,
  detail,
  action,
}: {
  title: string;
  detail: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="grid place-items-center px-6 py-14 text-center">
      <div className="mb-3.5 grid h-12 w-12 place-items-center rounded-2xl bg-primary/10 text-primary shadow-inner">
        <Sparkles className="h-6 w-6" />
      </div>
      <h3 className="text-sm font-bold text-foreground">{title}</h3>
      <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-muted-foreground">{detail}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

function Stat({
  label,
  value,
  note,
  trend,
  accent = 'primary',
}: {
  label: string;
  value: string | number;
  note: string;
  trend?: 'up' | 'down';
  accent?: 'primary' | 'accent' | 'coral';
}) {
  const accentGradients = {
    primary: 'from-primary/20 via-primary/5 to-transparent text-primary',
    accent: 'from-accent/25 via-accent/5 to-transparent text-amber-500',
    coral: 'from-coral/20 via-coral/5 to-transparent text-coral',
  };

  return (
    <div className="group relative overflow-hidden rounded-2xl border border-border/80 bg-card p-5 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.03)] transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:border-primary/40">
      <div
        className={`pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-gradient-to-br ${accentGradients[accent]} blur-xl transition-all group-hover:scale-125`}
      />
      <div className="relative">
        <div className="flex items-center justify-between">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
            {label}
          </p>
          <span className={`h-2 w-2 rounded-full ${accent === 'accent' ? 'bg-accent' : accent === 'coral' ? 'bg-coral' : 'bg-primary'}`} />
        </div>
        <p className="mt-3 font-serif text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
          {value}
        </p>
        <p className="mt-2.5 flex items-center gap-1.5 text-xs text-muted-foreground font-medium">
          {trend === 'up' ? (
            <span className="inline-flex items-center text-teal font-semibold">
              <ArrowUpRight className="h-3.5 w-3.5" />
            </span>
          ) : trend === 'down' ? (
            <span className="inline-flex items-center text-coral font-semibold">
              <ArrowDownRight className="h-3.5 w-3.5" />
            </span>
          ) : null}
          <span>{note}</span>
        </p>
      </div>
    </div>
  );
}

function Dashboard() {
  const summary = useGetDashboardSummary();
  const activities = useListActivities();
  const s = summary.data as DashboardSummary | undefined;
  const retry = () => {
    summary.refetch();
    activities.refetch();
  };

  return (
    <div className="animate-rise-in space-y-6">
      <PageTitle
        eyebrow="Operating Pulse · Live Intelligence"
        title="Good morning, Maya."
        description="The organization is steady. Key hiring momentum and capacity signals are highlighted for today."
        action={
          <Button variant="secondary" onClick={retry} dataTestId="button-refresh-dashboard">
            <RefreshCw className="h-3.5 w-3.5" /> Refresh pulse
          </Button>
        }
      />

      {summary.isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          <LoadingPanel rows={3} />
          <LoadingPanel rows={3} />
          <LoadingPanel rows={3} />
          <LoadingPanel rows={3} />
          <LoadingPanel rows={3} />
        </div>
      ) : summary.isError ? (
        <QueryError message={errorText(summary.error)} retry={retry} />
      ) : (
        s && (
          <>
            {/* Stat Cards */}
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
              <Stat label="Open roles" value={s.openRoles} note="2 high priority" accent="accent" />
              <Stat label="Candidates in review" value={s.candidatesInReview} note="Across active roles" />
              <Stat label="Active people" value={s.activePeople} note={`${s.availabilityRate}% available`} trend="up" />
              <Stat label="Unassigned work" value={s.unassignedTasks} note={`${s.assignedTasks} already covered`} accent="coral" />
              <Stat label="Hiring velocity" value={`${s.hiringVelocity}d`} note="Median time to slate" trend="up" accent="accent" />
            </div>

            {/* Capacity & Activity Section */}
            <div className="grid gap-6 xl:grid-cols-[1.35fr_0.85fr]">
              <Panel>
                <SectionHead
                  title="Team Capacity"
                  detail="Real-time load distribution by department"
                  action={
                    <Link
                      href="/people"
                      className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline"
                      data-testid="link-view-capacity"
                    >
                      View people <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  }
                />
                <div className="p-6">
                  {s.departmentLoad?.length ? (
                    s.departmentLoad.map((dept) => {
                      const isHigh = dept.utilization > 85;
                      const isMedium = dept.utilization > 70;
                      return (
                        <div key={dept.department} className="mb-5 last:mb-0">
                          <div className="mb-2 flex items-center justify-between text-xs">
                            <span className="font-semibold text-foreground">
                              {dept.department}
                              <span className="ml-2 rounded-full border border-border bg-muted/60 px-2 py-0.5 font-mono text-[10px] text-muted-foreground">
                                {dept.headcount} people
                              </span>
                            </span>
                            <span
                              className={`font-mono font-bold ${
                                isHigh ? 'text-coral' : isMedium ? 'text-amber-600 dark:text-amber-400' : 'text-primary'
                              }`}
                            >
                              {dept.utilization}%
                            </span>
                          </div>
                          <div className="h-2.5 overflow-hidden rounded-full bg-muted/80 p-0.5">
                            <div
                              className={`h-full rounded-full transition-all duration-500 ${
                                isHigh
                                  ? 'bg-gradient-to-r from-coral to-rose-600'
                                  : isMedium
                                  ? 'bg-gradient-to-r from-amber-400 to-amber-500'
                                  : 'bg-gradient-to-r from-teal to-emerald-500'
                              }`}
                              style={{ width: `${Math.min(dept.utilization, 100)}%` }}
                            />
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <Empty
                      title="No capacity signals yet"
                      detail="Once people and work are connected, department load will display here."
                    />
                  )}
                </div>
              </Panel>

              <Panel>
                <SectionHead
                  title="Recent Activity"
                  detail="Live updates across workforce agents"
                  action={<ActivityIcon className="h-4 w-4 text-muted-foreground" />}
                />
                <ActivityList
                  activities={(activities.data as Activity[] | undefined) ?? s.recentActivity ?? []}
                  loading={activities.isLoading}
                />
              </Panel>
            </div>

            {/* Hiring Momentum & Work Cards */}
            <div className="grid gap-6 lg:grid-cols-2">
              <Panel>
                <SectionHead
                  title="Hiring Momentum"
                  detail="Active pipelines with candidate movement"
                  action={
                    <Link
                      href="/hiring"
                      className="text-xs font-bold text-primary hover:underline"
                      data-testid="link-view-hiring"
                    >
                      Open hiring room
                    </Link>
                  }
                />
                <div className="p-6">
                  <div className="grid grid-cols-3 gap-3 text-center">
                    <div className="rounded-xl border border-border/80 bg-muted/40 p-4 transition-all hover:bg-muted/70">
                      <p className="font-serif text-2xl font-bold text-foreground">{s.openRoles}</p>
                      <p className="mt-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                        Open Roles
                      </p>
                    </div>
                    <div className="rounded-xl border border-accent/30 bg-accent/15 p-4 transition-all hover:bg-accent/25">
                      <p className="font-serif text-2xl font-bold text-foreground">{s.candidatesInReview}</p>
                      <p className="mt-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                        In Review
                      </p>
                    </div>
                    <div className="rounded-xl border border-teal/30 bg-teal/10 p-4 transition-all hover:bg-teal/20">
                      <p className="font-serif text-2xl font-bold text-teal">{s.hiringVelocity}d</p>
                      <p className="mt-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                        Velocity
                      </p>
                    </div>
                  </div>
                  <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
                    The Hiring Agent scores candidate resumes against skill frameworks and highlights potential gaps before candidates reach your slate.
                  </p>
                </div>
              </Panel>

              <Panel>
                <SectionHead
                  title="Unassigned Work"
                  detail="Tasks waiting for team allocation"
                  action={
                    <Link
                      href="/work"
                      className="text-xs font-bold text-primary hover:underline"
                      data-testid="link-view-work"
                    >
                      Review queue
                    </Link>
                  }
                />
                <div className="p-6">
                  <div className="flex items-center gap-4">
                    <div className="grid h-16 w-16 place-items-center rounded-2xl bg-coral/10 text-coral border border-coral/20 shadow-sm">
                      <Target className="h-7 w-7" />
                    </div>
                    <div>
                      <p className="font-serif text-3xl font-extrabold text-foreground">{s.unassignedTasks}</p>
                      <p className="text-xs text-muted-foreground font-medium">tasks are currently waiting for owner assignment</p>
                    </div>
                  </div>
                  <div className="mt-5 flex items-center justify-between border-t border-border pt-4 text-xs">
                    <span className="text-muted-foreground">Workforce agent recommendations ready</span>
                    <Link
                      href="/work"
                      className="inline-flex items-center gap-1 font-bold text-primary hover:underline"
                      data-testid="link-auto-assign"
                    >
                      Run assignment <ArrowUpRight className="h-3 w-3" />
                    </Link>
                  </div>
                </div>
              </Panel>
            </div>
          </>
        )
      )}
    </div>
  );
}

function ActivityList({ activities, loading }: { activities: Activity[]; loading: boolean }) {
  if (loading) {
    return (
      <div className="space-y-4 p-6">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-10 animate-pulse rounded-xl bg-muted/60" />
        ))}
      </div>
    );
  }
  if (!activities.length) {
    return (
      <Empty
        title="A quiet workspace"
        detail="Hiring milestones, team capacity changes, and work assignments will stream here."
      />
    );
  }
  return (
    <div className="divide-y divide-border/80">
      {activities.slice(0, 5).map((activity) => (
        <div key={activity.id} className="flex gap-3.5 p-4.5 transition-colors hover:bg-muted/30">
          <div className={`mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-xl border ${toneClass(activity.tone)}`}>
            <Zap className="h-3.5 w-3.5" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-foreground">{activity.title}</p>
            <p className="mt-0.5 truncate text-xs text-muted-foreground">{activity.detail}</p>
            <p className="mt-1 font-mono text-[10px] text-muted-foreground/60">{activity.time}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

function Modal({
  title,
  open,
  onClose,
  children,
  wide = false,
}: {
  title: string;
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
  wide?: boolean;
}) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-0 backdrop-blur-md sm:items-center sm:p-6 animate-fade-in"
      onClick={onClose}
    >
      <div
        className={`max-h-[92dvh] w-full overflow-auto rounded-t-2xl border border-border bg-card shadow-2xl sm:rounded-2xl ${
          wide ? 'max-w-2xl' : 'max-w-lg'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-border bg-card/95 px-6 py-4.5 backdrop-blur-sm">
          <h2 className="font-serif text-xl font-bold tracking-tight text-foreground">{title}</h2>
          <button
            onClick={onClose}
            className="rounded-xl border border-transparent p-2 text-muted-foreground hover:border-border hover:bg-muted hover:text-foreground"
            data-testid="button-close-modal"
            aria-label="Close dialog"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  type = 'text',
  required = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
  required?: boolean;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-bold text-muted-foreground">
        {label}
        {required && <span className="text-coral"> *</span>}
      </span>
      <input
        required={required}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm text-foreground outline-none transition-all placeholder:text-muted-foreground/50 focus:border-primary focus:ring-4 focus:ring-primary/10"
      />
    </label>
  );
}

function TextField({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-bold text-muted-foreground">{label}</span>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="min-h-24 w-full resize-y rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm text-foreground outline-none transition-all placeholder:text-muted-foreground/50 focus:border-primary focus:ring-4 focus:ring-primary/10"
      />
    </label>
  );
}

function FormActions({
  pending,
  onCancel,
  label = 'Save',
}: {
  pending: boolean;
  onCancel: () => void;
  label?: string;
}) {
  return (
    <div className="mt-6 flex justify-end gap-2.5 border-t border-border pt-5">
      <Button variant="ghost" onClick={onCancel}>
        Cancel
      </Button>
      <Button type="submit" disabled={pending} dataTestId="button-submit-form">
        {pending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
        {label}
      </Button>
    </div>
  );
}

function CsvImport({
  onRows,
  label = 'Import CSV',
}: {
  onRows: (rows: Record<string, string>[]) => void;
  label?: string;
}) {
  const ref = useRef<HTMLInputElement>(null);
  const parse = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result ?? '');
      const [header, ...lines] = text.split(/\r?\n/).filter(Boolean);
      const keys = (header ?? '').split(',').map((key) => key.trim().toLowerCase().replace(/\s+/g, ''));
      const rows = lines.map((line) => {
        const values = line.split(',').map((value) => value.trim().replace(/^"|"$/g, ''));
        return keys.reduce<Record<string, string>>((acc, key, i) => ({ ...acc, [key]: values[i] ?? '' }), {});
      });
      onRows(rows);
    };
    reader.readAsText(file);
  };
  return (
    <>
      <input
        ref={ref}
        type="file"
        accept=".csv,text/csv"
        className="hidden"
        onChange={(e) => e.target.files?.[0] && parse(e.target.files[0])}
      />
      <Button variant="secondary" onClick={() => ref.current?.click()} dataTestId="button-import-csv">
        <Upload className="h-3.5 w-3.5" /> {label}
      </Button>
    </>
  );
}

function useToastMessage() {
  const [message, setMessage] = useState('');
  const show = (value: string) => {
    setMessage(value);
    window.setTimeout(() => setMessage(''), 3500);
  };
  return { message, show };
}

function Toast({ message }: { message: string }) {
  return message ? (
    <div className="fixed bottom-6 right-6 z-[60] flex items-center gap-2.5 rounded-2xl border border-sidebar-border bg-sidebar px-4.5 py-3 text-xs font-semibold text-sidebar-foreground shadow-2xl animate-rise-in">
      <Check className="h-4 w-4 text-teal" />
      <span>{message}</span>
    </div>
  ) : null;
}

function Hiring() {
  const qc = useQueryClient();
  const jobs = useListJobs();
  const candidates = useListCandidates();
  const createJob = useCreateJob();
  const createCandidate = useCreateCandidate();
  const score = useScoreCandidate();
  const toast = useToastMessage();

  const [tab, setTab] = useState<'roles' | 'candidates'>('roles');
  const [modal, setModal] = useState<'job' | 'candidate' | 'score' | null>(null);
  const [selected, setSelected] = useState<Candidate | null>(null);
  const [query, setQuery] = useState('');

  const [job, setJob] = useState({
    title: '',
    department: '',
    location: '',
    employmentType: 'Full-time',
    priority: 'High',
    skills: '',
    description: '',
  });
  const [candidate, setCandidate] = useState({
    name: '',
    email: '',
    location: '',
    role: '',
    jobId: '',
    resumeText: '',
  });

  const refresh = () => {
    jobs.refetch();
    candidates.refetch();
  };

  const submitJob = (e: React.FormEvent) => {
    e.preventDefault();
    createJob.mutate(
      {
        data: {
          ...job,
          skills: job.skills
            .split(',')
            .map((x) => x.trim())
            .filter(Boolean),
        },
      },
      {
        onSuccess: () => {
          qc.invalidateQueries({ queryKey: getListJobsQueryKey() });
          qc.invalidateQueries({ queryKey: getGetDashboardSummaryQueryKey() });
          setModal(null);
          setJob({
            title: '',
            department: '',
            location: '',
            employmentType: 'Full-time',
            priority: 'High',
            skills: '',
            description: '',
          });
          toast.show('Role created and added to the hiring room.');
        },
        onError: (e) => toast.show(errorText(e)),
      }
    );
  };

  const submitCandidate = (e: React.FormEvent) => {
    e.preventDefault();
    createCandidate.mutate(
      {
        data: {
          ...candidate,
          jobId: candidate.jobId ? Number(candidate.jobId) : null,
          resumeText: candidate.resumeText || null,
        },
      },
      {
        onSuccess: () => {
          qc.invalidateQueries({ queryKey: getListCandidatesQueryKey() });
          qc.invalidateQueries({ queryKey: getGetDashboardSummaryQueryKey() });
          setModal(null);
          setCandidate({ name: '', email: '', location: '', role: '', jobId: '', resumeText: '' });
          toast.show('Candidate added to review.');
        },
        onError: (e) => toast.show(errorText(e)),
      }
    );
  };

  const importCandidates = (rows: Record<string, string>[]) => {
    rows.forEach((row) =>
      createCandidate.mutate({
        data: {
          name: row.name || 'Unnamed candidate',
          email: row.email || '',
          location: row.location || '',
          role: row.role || '',
          jobId: row.jobid ? Number(row.jobid) : null,
          resumeText: row.resumetext || null,
        },
      }, {
        onSuccess: () => qc.invalidateQueries({ queryKey: getListCandidatesQueryKey() }),
      })
    );
    toast.show(`${rows.length} candidates queued for import.`);
  };

  const list = ((candidates.data as Candidate[] | undefined) ?? []).filter((c) =>
    [c.name, c.role, c.location].join(' ').toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="animate-rise-in space-y-6">
      <PageTitle
        eyebrow="Talent Intelligence · Signal Over Volume"
        title="Hiring room"
        description="Make precision talent decisions with evidence-based scoring and clear skill matching."
        action={
          <div className="flex gap-2.5">
            <CsvImport onRows={importCandidates} />
            <Button
              onClick={() => setModal(tab === 'roles' ? 'job' : 'candidate')}
              dataTestId="button-add-hiring"
            >
              <Plus className="h-3.5 w-3.5" /> Add {tab === 'roles' ? 'role' : 'candidate'}
            </Button>
          </div>
        }
      />

      {/* Segmented Control Tabs */}
      <div className="flex items-center justify-between border-b border-border pb-1">
        <div className="flex gap-2 rounded-xl bg-muted/60 p-1">
          {(['roles', 'candidates'] as const).map((item) => (
            <button
              key={item}
              className={`rounded-lg px-4 py-2 text-xs font-bold transition-all ${
                tab === item
                  ? 'bg-card text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
              onClick={() => setTab(item)}
              data-testid={`button-tab-${item}`}
            >
              {item === 'roles' ? 'Open roles' : 'Candidate pipeline'}
              <span className="ml-2 rounded-full bg-muted px-2 py-0.5 font-mono text-[10px] text-muted-foreground">
                {item === 'roles' ? jobs.data?.length ?? 0 : candidates.data?.length ?? 0}
              </span>
            </button>
          ))}
        </div>
        <div className="hidden items-center gap-1.5 text-xs text-muted-foreground sm:flex">
          <Filter className="h-3.5 w-3.5" /> Updated just now
        </div>
      </div>

      {tab === 'roles' ? (
        <Roles
          jobs={(jobs.data as JobRole[] | undefined) ?? []}
          loading={jobs.isLoading}
          error={jobs.isError ? errorText(jobs.error) : ''}
          retry={refresh}
          onCreate={() => setModal('job')}
        />
      ) : (
        <Panel>
          <div className="flex flex-col gap-3 border-b border-border p-4.5 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-3 h-4 w-4 text-muted-foreground" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search candidates by name, role, or location..."
                className="w-full rounded-xl border border-input bg-background py-2.5 pl-10 pr-3.5 text-sm outline-none transition-all focus:border-primary focus:ring-4 focus:ring-primary/10"
                data-testid="input-search-candidates"
              />
            </div>
            <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              {list.length} records
            </span>
          </div>
          {candidates.isLoading ? (
            <LoadingPanel />
          ) : candidates.isError ? (
            <QueryError message={errorText(candidates.error)} retry={refresh} />
          ) : list.length ? (
            <div className="divide-y divide-border/80">
              {list.map((c) => (
                <CandidateRow
                  key={c.id}
                  candidate={c}
                  onScore={() => {
                    setSelected(c);
                    setModal('score');
                  }}
                />
              ))}
            </div>
          ) : (
            <Empty
              title="No candidates in this view"
              detail="Import a CSV or add the first candidate to start evaluating talent signals."
              action={
                <Button onClick={() => setModal('candidate')}>
                  <Plus className="h-3.5 w-3.5" /> Add candidate
                </Button>
              }
            />
          )}
        </Panel>
      )}

      {/* Create Role Modal */}
      <Modal title="Create an open role" open={modal === 'job'} onClose={() => setModal(null)} wide>
        <form onSubmit={submitJob} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Role title"
              value={job.title}
              onChange={(v) => setJob({ ...job, title: v })}
              placeholder="e.g. Senior Product Designer"
              required
            />
            <Field
              label="Department"
              value={job.department}
              onChange={(v) => setJob({ ...job, department: v })}
              placeholder="Product"
              required
            />
            <Field
              label="Location"
              value={job.location}
              onChange={(v) => setJob({ ...job, location: v })}
              placeholder="Remote / Bengaluru"
              required
            />
            <Field
              label="Employment type"
              value={job.employmentType}
              onChange={(v) => setJob({ ...job, employmentType: v })}
              placeholder="Full-time"
            />
            <Field
              label="Priority"
              value={job.priority}
              onChange={(v) => setJob({ ...job, priority: v })}
              placeholder="High"
            />
            <Field
              label="Skills (comma separated)"
              value={job.skills}
              onChange={(v) => setJob({ ...job, skills: v })}
              placeholder="Figma, research, systems"
            />
          </div>
          <TextField
            label="Role context"
            value={job.description}
            onChange={(v) => setJob({ ...job, description: v })}
            placeholder="What will make this person successful in this role?"
          />
          <FormActions pending={createJob.isPending} onCancel={() => setModal(null)} label="Create role" />
        </form>
      </Modal>

      {/* Add Candidate Modal */}
      <Modal title="Add a candidate" open={modal === 'candidate'} onClose={() => setModal(null)} wide>
        <form onSubmit={submitCandidate} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Full name"
              value={candidate.name}
              onChange={(v) => setCandidate({ ...candidate, name: v })}
              required
            />
            <Field
              label="Email"
              value={candidate.email}
              onChange={(e) => setCandidate({ ...candidate, email: e })}
              type="email"
              required
            />
            <Field
              label="Location"
              value={candidate.location}
              onChange={(v) => setCandidate({ ...candidate, location: v })}
            />
            <Field
              label="Role applied for"
              value={candidate.role}
              onChange={(v) => setCandidate({ ...candidate, role: v })}
              required
            />
          </div>
          <TextField
            label="Resume or profile text"
            value={candidate.resumeText}
            onChange={(v) => setCandidate({ ...candidate, resumeText: v })}
            placeholder="Paste candidate experience or resume text here to enable automated AI scoring."
          />
          <FormActions pending={createCandidate.isPending} onCancel={() => setModal(null)} label="Add candidate" />
        </form>
      </Modal>

      {/* Candidate Score Modal */}
      <Modal title="Candidate Intelligence Review" open={modal === 'score'} onClose={() => setModal(null)}>
        <div className="rounded-2xl border border-border bg-muted/40 p-5">
          <div className="flex items-center gap-3.5">
            <Avatar name={selected?.name ?? ''} />
            <div>
              <p className="font-bold text-foreground">{selected?.name}</p>
              <p className="text-xs text-muted-foreground">{selected?.role}</p>
            </div>
            {selected?.score ? (
              <span className="ml-auto rounded-xl border border-teal/20 bg-teal/10 px-3 py-1 font-mono text-sm font-bold text-teal">
                {selected.score} score
              </span>
            ) : null}
          </div>
          <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
            The Hiring Agent reviews role competencies, candidate resume evidence, and skill frameworks. It surfaces evidence highlights and transparent evaluation notes.
          </p>
          {selected?.summary && (
            <div className="mt-4 rounded-xl border border-border bg-card p-3 text-xs text-foreground">
              <span className="font-semibold text-primary">Summary: </span>
              {selected.summary}
            </div>
          )}
        </div>
        <div className="mt-6 flex justify-end gap-2.5">
          <Button variant="ghost" onClick={() => setModal(null)}>
            Close
          </Button>
          <Button
            onClick={() =>
              selected &&
              score.mutate(
                { id: selected.id },
                {
                  onSuccess: () => {
                    qc.invalidateQueries({ queryKey: getListCandidatesQueryKey() });
                    setModal(null);
                    toast.show('Candidate scored with fresh evidence.');
                  },
                  onError: (e) => toast.show(errorText(e)),
                }
              )
            }
            disabled={score.isPending}
          >
            {score.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
            Run AI score
          </Button>
        </div>
      </Modal>

      <Toast message={toast.message} />
    </div>
  );
}

function Roles({
  jobs,
  loading,
  error,
  retry,
  onCreate,
}: {
  jobs: JobRole[];
  loading: boolean;
  error: string;
  retry: () => void;
  onCreate: () => void;
}) {
  if (loading) {
    return (
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <LoadingPanel />
        <LoadingPanel />
        <LoadingPanel />
      </div>
    );
  }
  if (error) return <QueryError message={error} retry={retry} />;
  if (!jobs.length) {
    return (
      <Panel>
        <Empty
          title="No open roles yet"
          detail="Create your first role to give the hiring room clear talent briefs."
          action={
            <Button onClick={onCreate}>
              <Plus className="h-3.5 w-3.5" /> Create role
            </Button>
          }
        />
      </Panel>
    );
  }
  return (
    <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
      {jobs.map((job) => {
        const isHigh = job.priority.toLowerCase() === 'high';
        return (
          <Panel
            key={job.id}
            className="group p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:border-primary/40 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between">
                <div className="grid h-11 w-11 place-items-center rounded-xl bg-primary/10 text-primary border border-primary/20 shadow-sm transition-transform group-hover:scale-105">
                  <BriefcaseBusiness className="h-5 w-5" />
                </div>
                <span
                  className={`rounded-full px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-wider ${
                    isHigh ? 'bg-coral/10 text-coral border border-coral/20' : 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20'
                  }`}
                >
                  {job.priority} priority
                </span>
              </div>
              <h3 className="mt-4 font-serif text-xl font-bold text-foreground tracking-tight">{job.title}</h3>
              <p className="mt-1 text-xs text-muted-foreground font-medium">
                {job.department} · {job.location} · {job.employmentType}
              </p>
              <p className="mt-3.5 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                {job.description || 'A clear brief is ready for candidate matching.'}
              </p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {job.skills?.slice(0, 4).map((skill) => (
                  <span
                    key={skill}
                    className="rounded-lg border border-border bg-muted/60 px-2.5 py-1 font-mono text-[10px] font-medium text-muted-foreground"
                  >
                    #{skill}
                  </span>
                ))}
              </div>
            </div>
            <div className="mt-5 flex items-center justify-between border-t border-border pt-4 text-xs">
              <span className="font-semibold text-foreground">{job.applicants} applicants</span>
              <span className="rounded-full bg-teal/10 px-2 py-0.5 font-mono text-[10px] font-bold text-teal">
                {job.status}
              </span>
            </div>
          </Panel>
        );
      })}
    </div>
  );
}

function CandidateRow({ candidate, onScore }: { candidate: Candidate; onScore: () => void }) {
  const isHighFit = candidate.score >= 80;
  return (
    <div className="flex flex-col gap-4 p-5 transition-colors hover:bg-muted/40 sm:flex-row sm:items-center">
      <Avatar name={candidate.name} />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="font-bold text-sm text-foreground">{candidate.name}</p>
          <span
            className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
              candidate.stage?.toLowerCase().includes('review')
                ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20'
                : 'bg-teal/10 text-teal border border-teal/20'
            }`}
          >
            {candidate.stage}
          </span>
        </div>
        <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <Mail className="h-3.5 w-3.5 text-muted-foreground/60" />
            {candidate.email}
          </span>
          <span className="flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-muted-foreground/60" />
            {candidate.location}
          </span>
          <span className="rounded-md bg-muted/60 px-2 py-0.5 font-mono text-[10px]">
            {candidate.experience}
          </span>
        </p>
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {candidate.skills?.slice(0, 4).map((skill) => (
            <span
              key={skill}
              className="rounded-md border border-border/80 bg-card px-2 py-0.5 font-mono text-[10px] text-muted-foreground"
            >
              #{skill}
            </span>
          ))}
        </div>
      </div>
      <div className="flex items-center gap-5 sm:text-right">
        <div>
          <p className={`font-serif text-2xl font-extrabold ${isHighFit ? 'text-teal' : 'text-primary'}`}>
            {candidate.score || '—'}
          </p>
          <p className="font-mono text-[9px] font-semibold uppercase tracking-widest text-muted-foreground">
            Fit score
          </p>
        </div>
        <Button variant="secondary" onClick={onScore} dataTestId={`button-score-candidate-${candidate.id}`}>
          <Sparkles className="h-3.5 w-3.5 text-accent" /> Explain
        </Button>
      </div>
    </div>
  );
}

function People() {
  const qc = useQueryClient();
  const employees = useListEmployees();
  const create = useCreateEmployee();
  const toast = useToastMessage();
  const [modal, setModal] = useState(false);
  const [query, setQuery] = useState('');
  const [form, setForm] = useState({
    name: '',
    role: '',
    department: '',
    availability: 'Available',
    capacity: '100',
    skills: '',
  });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    create.mutate(
      {
        data: {
          ...form,
          capacity: Number(form.capacity),
          skills: form.skills
            .split(',')
            .map((x) => x.trim())
            .filter(Boolean),
        },
      },
      {
        onSuccess: () => {
          qc.invalidateQueries({ queryKey: getListEmployeesQueryKey() });
          qc.invalidateQueries({ queryKey: getGetDashboardSummaryQueryKey() });
          setModal(false);
          setForm({ name: '', role: '', department: '', availability: 'Available', capacity: '100', skills: '' });
          toast.show('Person added to the directory.');
        },
        onError: (e) => toast.show(errorText(e)),
      }
    );
  };

  const importPeople = (rows: Record<string, string>[]) => {
    rows.forEach((row) =>
      create.mutate({
        data: {
          name: row.name || 'Unnamed person',
          role: row.role || '',
          department: row.department || '',
          availability: row.availability || 'Available',
          capacity: Number(row.capacity) || 100,
          skills: (row.skills || '').split('|').map((x) => x.trim()).filter(Boolean),
        },
      }, {
        onSuccess: () => qc.invalidateQueries({ queryKey: getListEmployeesQueryKey() }),
      })
    );
    toast.show(`${rows.length} people queued for import.`);
  };

  const list = ((employees.data as Employee[] | undefined) ?? []).filter((p) =>
    [p.name, p.role, p.department, p.skills?.join(' ')].join(' ').toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="animate-rise-in space-y-6">
      <PageTitle
        eyebrow="Organization Mapping · Capacity Matrix"
        title="People & capacity"
        description="See the human shape of the organization: availability, real-time load, and skill coverage."
        action={
          <div className="flex gap-2.5">
            <CsvImport onRows={importPeople} />
            <Button onClick={() => setModal(true)} dataTestId="button-add-person">
              <UserRoundPlus className="h-3.5 w-3.5" /> Add person
            </Button>
          </div>
        }
      />

      <Panel>
        <div className="flex flex-col gap-3 border-b border-border p-4.5 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-3 h-4 w-4 text-muted-foreground" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search people, teams, or skills..."
              className="w-full rounded-xl border border-input bg-background py-2.5 pl-10 pr-3.5 text-sm outline-none transition-all focus:border-primary focus:ring-4 focus:ring-primary/10"
              data-testid="input-search-people"
            />
          </div>
          <div className="hidden gap-2 text-xs font-semibold sm:flex">
            <span className="rounded-full border border-teal/20 bg-teal/10 px-2.5 py-1 text-teal">
              Available
            </span>
            <span className="rounded-full border border-coral/20 bg-coral/10 px-2.5 py-1 text-coral">
              At capacity
            </span>
          </div>
        </div>

        {employees.isLoading ? (
          <LoadingPanel rows={5} />
        ) : employees.isError ? (
          <QueryError message={errorText(employees.error)} retry={() => employees.refetch()} />
        ) : list.length ? (
          <div className="divide-y divide-border/80">
            {list.map((person) => (
              <PersonRow key={person.id} person={person} />
            ))}
          </div>
        ) : (
          <Empty
            title="Your directory is waiting"
            detail="Add people manually or import a CSV to map capacity across the organization."
            action={
              <Button onClick={() => setModal(true)}>
                <Plus className="h-3.5 w-3.5" /> Add person
              </Button>
            }
          />
        )}
      </Panel>

      <Modal title="Add a person" open={modal} onClose={() => setModal(false)}>
        <form onSubmit={submit} className="space-y-4">
          <Field
            label="Full name"
            value={form.name}
            onChange={(v) => setForm({ ...form, name: v })}
            placeholder="e.g. Alex Morgan"
            required
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Role"
              value={form.role}
              onChange={(v) => setForm({ ...form, role: v })}
              placeholder="Product Designer"
              required
            />
            <Field
              label="Department"
              value={form.department}
              onChange={(v) => setForm({ ...form, department: v })}
              placeholder="Product"
              required
            />
            <Field
              label="Availability"
              value={form.availability}
              onChange={(v) => setForm({ ...form, availability: v })}
              placeholder="Available"
            />
            <Field
              label="Capacity %"
              value={form.capacity}
              onChange={(v) => setForm({ ...form, capacity: v })}
              type="number"
            />
          </div>
          <Field
            label="Skills (comma separated)"
            value={form.skills}
            onChange={(v) => setForm({ ...form, skills: v })}
            placeholder="React, Figma, Research"
          />
          <FormActions pending={create.isPending} onCancel={() => setModal(false)} label="Add person" />
        </form>
      </Modal>

      <Toast message={toast.message} />
    </div>
  );
}

function PersonRow({ person }: { person: Employee }) {
  const risk = person.utilization >= 90 || person.status?.toLowerCase().includes('over');
  const isMedium = person.utilization > 70;
  return (
    <div className="grid gap-4 p-5 transition-colors hover:bg-muted/40 md:grid-cols-[1.5fr_1fr_1.1fr_1.3fr_auto] md:items-center">
      <div className="flex items-center gap-3.5">
        <Avatar name={person.name} />
        <div className="min-w-0">
          <p className="text-sm font-bold text-foreground truncate">{person.name}</p>
          <p className="mt-0.5 text-xs text-muted-foreground truncate">
            {person.role} · {person.department}
          </p>
        </div>
      </div>
      <div>
        <p className="font-mono text-xs font-semibold text-foreground">{person.availability}</p>
        <p className="mt-0.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
          availability
        </p>
      </div>
      <div>
        <div className="flex items-center justify-between text-xs">
          <span className={`font-mono font-bold ${risk ? 'text-coral' : isMedium ? 'text-amber-500' : 'text-primary'}`}>
            {person.utilization}%
          </span>
          <span className="text-muted-foreground text-[11px]">{person.capacity}% cap.</span>
        </div>
        <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-muted/80">
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              risk ? 'bg-coral' : isMedium ? 'bg-amber-500' : 'bg-teal'
            }`}
            style={{ width: `${Math.min(person.utilization, 100)}%` }}
          />
        </div>
        <p className="mt-1 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
          {person.workloadLabel}
        </p>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {person.skills?.slice(0, 4).map((skill) => (
          <span
            key={skill}
            className="rounded-lg border border-border/80 bg-muted/60 px-2 py-0.5 font-mono text-[10px] text-muted-foreground"
          >
            #{skill}
          </span>
        ))}
      </div>
      <span
        className={`rounded-full px-2.5 py-1 text-center font-mono text-[10px] font-bold uppercase tracking-wider ${
          risk
            ? 'bg-coral/10 text-coral border border-coral/20'
            : 'bg-teal/10 text-teal border border-teal/20'
        }`}
      >
        {risk ? 'Watch' : 'Healthy'}
      </span>
    </div>
  );
}

function Work() {
  const qc = useQueryClient();
  const tasks = useListTasks();
  const employees = useListEmployees();
  const create = useCreateTask();
  const assign = useAssignTask();
  const auto = useAutoAssignTasks();
  const toast = useToastMessage();

  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({
    title: '',
    department: '',
    priority: 'Medium',
    effort: '4',
    deadline: '',
    requiredSkills: '',
    description: '',
  });
  const [filter, setFilter] = useState<'all' | 'unassigned'>('all');
  const [agentResult, setAgentResult] = useState('');

  const refresh = () => tasks.refetch();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    create.mutate(
      {
        data: {
          ...form,
          effort: Number(form.effort),
          requiredSkills: form.requiredSkills
            .split(',')
            .map((x) => x.trim())
            .filter(Boolean),
        },
      },
      {
        onSuccess: () => {
          qc.invalidateQueries({ queryKey: getListTasksQueryKey() });
          qc.invalidateQueries({ queryKey: getGetDashboardSummaryQueryKey() });
          setModal(false);
          setForm({
            title: '',
            department: '',
            priority: 'Medium',
            effort: '4',
            deadline: '',
            requiredSkills: '',
            description: '',
          });
          toast.show('Task added to the work queue.');
        },
        onError: (e) => toast.show(errorText(e)),
      }
    );
  };

  const assignTo = (task: Task, employeeId: string) => {
    if (!employeeId) return;
    assign.mutate(
      {
        id: task.id,
        data: { employeeId: Number(employeeId), note: 'Assigned from work queue' },
      },
      {
        onSuccess: () => {
          qc.invalidateQueries({ queryKey: getListTasksQueryKey() });
          qc.invalidateQueries({ queryKey: getListEmployeesQueryKey() });
          toast.show('Task assigned. Capacity has been updated.');
        },
        onError: (e) => toast.show(errorText(e)),
      }
    );
  };

  const runAgent = () =>
    auto.mutate(undefined, {
      onSuccess: (result) => {
        qc.invalidateQueries({ queryKey: getListTasksQueryKey() });
        qc.invalidateQueries({ queryKey: getListEmployeesQueryKey() });
        qc.invalidateQueries({ queryKey: getGetDashboardSummaryQueryKey() });
        setAgentResult(result.summary);
        toast.show('Workforce agent completed assignment run.');
      },
      onError: (e) => toast.show(errorText(e)),
    });

  const list = ((tasks.data as Task[] | undefined) ?? []).filter((task) =>
    filter === 'unassigned' ? !task.assigneeId : true
  );

  return (
    <div className="animate-rise-in space-y-6">
      <PageTitle
        eyebrow="Work Allocation · Adaptive Workload"
        title="Work queue"
        description="Keep organizational work moving without causing workload bottlenecks or burnout."
        action={
          <div className="flex gap-2.5">
            <Button
              variant="secondary"
              onClick={runAgent}
              disabled={auto.isPending}
              dataTestId="button-auto-assign"
            >
              <WandSparkles className="h-3.5 w-3.5 text-accent" />
              {auto.isPending ? 'Agent thinking…' : 'Auto-assign'}
            </Button>
            <Button onClick={() => setModal(true)} dataTestId="button-add-task">
              <Plus className="h-3.5 w-3.5" /> Add task
            </Button>
          </div>
        }
      />

      {/* Workforce Agent Notification Card */}
      {agentResult && (
        <div className="flex items-start gap-3.5 rounded-2xl border border-primary/30 bg-primary/10 p-5 text-sm shadow-sm animate-rise-in">
          <div className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground shadow-sm">
            <Bot className="h-4 w-4" />
          </div>
          <div className="flex-1">
            <p className="font-bold text-foreground">Workforce Agent Briefing</p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{agentResult}</p>
          </div>
          <button
            className="rounded-lg p-1.5 text-muted-foreground hover:bg-primary/20 hover:text-foreground"
            onClick={() => setAgentResult('')}
            data-testid="button-dismiss-agent"
            aria-label="Dismiss message"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <Panel>
        <div className="flex flex-col justify-between gap-3 border-b border-border p-4.5 sm:flex-row sm:items-center">
          <div className="flex gap-1.5 rounded-xl bg-muted/60 p-1">
            <button
              className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition-all ${
                filter === 'all'
                  ? 'bg-card text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
              onClick={() => setFilter('all')}
              data-testid="button-filter-all"
            >
              All tasks
            </button>
            <button
              className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition-all ${
                filter === 'unassigned'
                  ? 'bg-card text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
              onClick={() => setFilter('unassigned')}
              data-testid="button-filter-unassigned"
            >
              Needs owner
            </button>
          </div>
          <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            {list.length} tasks in view
          </span>
        </div>

        {tasks.isLoading ? (
          <LoadingPanel rows={5} />
        ) : tasks.isError ? (
          <QueryError message={errorText(tasks.error)} retry={refresh} />
        ) : list.length ? (
          <div className="divide-y divide-border/80">
            {list.map((task) => (
              <TaskRow
                key={task.id}
                task={task}
                employees={(employees.data as Employee[] | undefined) ?? []}
                onAssign={assignTo}
                assigning={assign.isPending}
              />
            ))}
          </div>
        ) : (
          <Empty
            title={filter === 'unassigned' ? 'Nothing needs an owner' : 'Your queue is clear'}
            detail="New tasks will appear here with the skills and effort needed to complete them."
            action={
              <Button onClick={() => setModal(true)}>
                <Plus className="h-3.5 w-3.5" /> Add task
              </Button>
            }
          />
        )}
      </Panel>

      <Modal title="Create a task" open={modal} onClose={() => setModal(false)} wide>
        <form onSubmit={submit} className="space-y-4">
          <Field
            label="Task title"
            value={form.title}
            onChange={(v) => setForm({ ...form, title: v })}
            placeholder="e.g. Prepare Q4 compensation review"
            required
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Department"
              value={form.department}
              onChange={(v) => setForm({ ...form, department: v })}
              placeholder="Product"
              required
            />
            <Field
              label="Priority"
              value={form.priority}
              onChange={(v) => setForm({ ...form, priority: v })}
              placeholder="High"
            />
            <Field
              label="Effort (hours)"
              value={form.effort}
              onChange={(v) => setForm({ ...form, effort: v })}
              type="number"
            />
            <Field
              label="Deadline"
              value={form.deadline}
              onChange={(v) => setForm({ ...form, deadline: v })}
              type="date"
            />
            <Field
              label="Required skills"
              value={form.requiredSkills}
              onChange={(v) => setForm({ ...form, requiredSkills: v })}
              placeholder="Comp, analytics"
            />
          </div>
          <TextField
            label="Description"
            value={form.description}
            onChange={(v) => setForm({ ...form, description: v })}
            placeholder="What does successful completion look like?"
          />
          <FormActions pending={create.isPending} onCancel={() => setModal(false)} label="Create task" />
        </form>
      </Modal>

      <Toast message={toast.message} />
    </div>
  );
}

function TaskRow({
  task,
  employees,
  onAssign,
  assigning,
}: {
  task: Task;
  employees: Employee[];
  onAssign: (task: Task, id: string) => void;
  assigning: boolean;
}) {
  const isHigh = task.priority?.toLowerCase() === 'high';
  const isMedium = task.priority?.toLowerCase() === 'medium';

  return (
    <div className="grid gap-4 p-5 transition-colors hover:bg-muted/40 lg:grid-cols-[1.7fr_0.7fr_0.6fr_0.8fr_1fr] lg:items-center">
      <div>
        <div className="flex items-center gap-2.5">
          <span
            className={`h-2.5 w-2.5 rounded-full ${
              isHigh ? 'bg-coral animate-pulse' : isMedium ? 'bg-amber-500' : 'bg-teal'
            }`}
          />
          <p className="text-sm font-bold text-foreground">{task.title}</p>
        </div>
        <p className="mt-1 pl-5 text-xs text-muted-foreground line-clamp-1">{task.description}</p>
        <div className="mt-2.5 flex flex-wrap gap-1.5 pl-5">
          {task.requiredSkills?.map((skill) => (
            <span
              key={skill}
              className="rounded-md border border-border/80 bg-card px-2 py-0.5 font-mono text-[10px] text-muted-foreground"
            >
              #{skill}
            </span>
          ))}
        </div>
      </div>

      <div>
        <p className="text-xs font-semibold text-foreground">{task.department}</p>
        <p className="mt-0.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
          {task.effort}h effort
        </p>
      </div>

      <div>
        <span
          className={`rounded-full px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-wider ${
            isHigh
              ? 'bg-coral/10 text-coral border border-coral/20'
              : 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20'
          }`}
        >
          {task.priority}
        </span>
      </div>

      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <CalendarDays className="h-3.5 w-3.5 text-muted-foreground/60" />
        <span className="font-mono">{prettyDate(task.deadline)}</span>
      </div>

      <div>
        {task.assigneeName ? (
          <div className="flex items-center gap-2.5 rounded-xl border border-border bg-card p-2 shadow-sm">
            <Avatar name={task.assigneeName} />
            <span className="truncate text-xs font-semibold text-foreground">{task.assigneeName}</span>
          </div>
        ) : (
          <select
            defaultValue=""
            disabled={assigning}
            onChange={(e) => onAssign(task, e.target.value)}
            className="w-full rounded-xl border border-dashed border-primary/50 bg-primary/5 px-3 py-2 text-xs font-bold text-primary outline-none transition-all hover:bg-primary/10 focus:border-primary focus:ring-2 focus:ring-primary/20"
            data-testid={`select-assign-task-${task.id}`}
          >
            <option value="">Assign owner…</option>
            {employees.map((employee) => (
              <option key={employee.id} value={employee.id}>
                {employee.name} · {employee.utilization}% load
              </option>
            ))}
          </select>
        )}
      </div>
    </div>
  );
}

function SettingsPage() {
  const [saved, setSaved] = useState(false);
  const [digest, setDigest] = useState(true);
  const [agent, setAgent] = useState(true);

  return (
    <div className="animate-rise-in space-y-6">
      <PageTitle
        eyebrow="Preferences · Intelligent Workspace"
        title="Settings"
        description="Configure organization defaults, communication rhythms, and automated copilot parameters."
      />

      <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <Panel>
          <SectionHead
            title="Organization Preferences"
            detail="These defaults shape analytics and scheduling across the organization"
          />
          <div className="space-y-6 p-6">
            <label className="block">
              <span className="mb-1.5 block text-xs font-bold text-muted-foreground">Organization name</span>
              <input
                defaultValue="Crew HCM"
                className="w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm text-foreground outline-none transition-all focus:border-primary focus:ring-4 focus:ring-primary/10"
                data-testid="input-org-name"
              />
            </label>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1.5 block text-xs font-bold text-muted-foreground">Week starts on</span>
                <select
                  className="w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm text-foreground outline-none"
                  defaultValue="Monday"
                  data-testid="select-week-start"
                >
                  <option>Monday</option>
                  <option>Sunday</option>
                </select>
              </label>

              <label className="block">
                <span className="mb-1.5 block text-xs font-bold text-muted-foreground">Default timezone</span>
                <select
                  className="w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm text-foreground outline-none"
                  defaultValue="America/New_York"
                  data-testid="select-timezone"
                >
                  <option value="America/New_York">Eastern Time (ET)</option>
                  <option value="America/Chicago">Central Time (CT)</option>
                  <option value="America/Los_Angeles">Pacific Time (PT)</option>
                  <option value="Asia/Kolkata">India Standard Time (IST)</option>
                </select>
              </label>
            </div>

            <Toggle
              label="Weekly operating digest"
              detail="Receive an executive pulse on team capacity, hiring momentum, and unassigned work every Monday morning."
              checked={digest}
              onChange={() => setDigest(!digest)}
            />

            <Toggle
              label="Allow workforce agent recommendations"
              detail="Permit the autonomous copilot to calculate fair work allocation proposals."
              checked={agent}
              onChange={() => setAgent(!agent)}
            />

            <div className="flex justify-end border-t border-border pt-5">
              <Button
                onClick={() => {
                  setSaved(true);
                  window.setTimeout(() => setSaved(false), 2500);
                }}
                dataTestId="button-save-settings"
              >
                {saved ? <Check className="h-3.5 w-3.5 text-teal" /> : null}
                {saved ? 'Saved' : 'Save preferences'}
              </Button>
            </div>
          </div>
        </Panel>

        <Panel>
          <SectionHead title="AI Agent Copilot" detail="Real-time status of HCM background agents" />
          <div className="p-6">
            <div className="rounded-2xl border border-sidebar-border bg-sidebar p-6 text-sidebar-foreground shadow-lg">
              <div className="flex items-center gap-3">
                <div className="grid h-11 w-11 place-items-center rounded-xl bg-accent text-sidebar shadow-md">
                  <Bot className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-bold text-sidebar-foreground">Crew HCM Copilots</p>
                  <p className="font-mono text-[10px] uppercase tracking-widest text-teal font-semibold">
                    Autonomous & Ready
                  </p>
                </div>
                <span className="relative ml-auto flex h-3 w-3">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-teal opacity-75" />
                  <span className="relative inline-flex h-3 w-3 rounded-full bg-teal" />
                </span>
              </div>

              <p className="mt-4 text-xs leading-relaxed text-sidebar-foreground/75">
                Agents review candidate resumes against skill requirements and recommend balanced task assignments. Every suggestion includes an inspectable rationale.
              </p>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-sidebar-border bg-sidebar-accent/50 p-3.5">
                  <p className="font-mono text-lg font-bold text-accent">Hiring Agent</p>
                  <p className="mt-1 text-[10px] text-sidebar-foreground/60">Scoring & Gaps</p>
                </div>
                <div className="rounded-xl border border-sidebar-border bg-sidebar-accent/50 p-3.5">
                  <p className="font-mono text-lg font-bold text-teal">Workforce Agent</p>
                  <p className="mt-1 text-[10px] text-sidebar-foreground/60">Capacity & Assignment</p>
                </div>
              </div>
            </div>

            <div className="mt-6 space-y-3.5 text-xs">
              <div className="flex items-center justify-between border-b border-border pb-3">
                <span className="flex items-center gap-2 text-muted-foreground">
                  <Clock3 className="h-3.5 w-3.5" /> Last agent heartbeat
                </span>
                <span className="font-mono font-semibold text-foreground">Just now</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-muted-foreground">
                  <Gauge className="h-3.5 w-3.5" /> Autonomous proposals this month
                </span>
                <span className="font-mono font-bold text-foreground">47 decisions</span>
              </div>
            </div>
          </div>
        </Panel>
      </div>
    </div>
  );
}

function Toggle({
  label,
  detail,
  checked,
  onChange,
}: {
  label: string;
  detail: string;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <button
      className="flex w-full items-start gap-4 text-left group"
      onClick={onChange}
      data-testid={`button-toggle-${label.toLowerCase().replaceAll(' ', '-')}`}
    >
      <span
        className={`mt-0.5 flex h-6 w-11 shrink-0 rounded-full p-0.5 transition-colors duration-200 ${
          checked ? 'bg-primary justify-end' : 'bg-muted justify-start border border-border'
        }`}
      >
        <span
          className={`h-5 w-5 rounded-full shadow-sm transition-transform duration-200 ${
            checked ? 'bg-primary-foreground' : 'bg-card'
          }`}
        />
      </span>
      <span>
        <span className="block text-sm font-bold text-foreground group-hover:text-primary transition-colors">
          {label}
        </span>
        <span className="mt-1 block text-xs leading-relaxed text-muted-foreground">{detail}</span>
      </span>
    </button>
  );
}

function Router() {
  return (
    <ErrorBoundary resetKey={location.pathname}>
      <Shell>
        <Switch>
          <Route path="/" component={Dashboard} />
          <Route path="/hiring" component={Hiring} />
          <Route path="/people" component={People} />
          <Route path="/work" component={Work} />
          <Route path="/settings" component={SettingsPage} />
          <Route component={NotFound} />
        </Switch>
      </Shell>
    </ErrorBoundary>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;