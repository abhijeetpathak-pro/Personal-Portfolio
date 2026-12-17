import { brand } from "@shared/brand.config";
import { useState } from "react";
import { Link } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { AdminCalls } from "@/components/admin/AdminCalls";
import { AdminProjects } from "@/components/admin/AdminProjects";
import { AdminStatus } from "@/components/admin/AdminStatus";
import { startLogin } from "@/const";
import { usePageTitle } from "@/lib/hooks";
import { trpc } from "@/lib/trpc";

type TabKey = "calls" | "projects" | "status";

function Shell({ children, right }: { children: React.ReactNode; right?: React.ReactNode }) {
  return (
    <div className="forest grain min-h-screen">
      <header className="border-b border-[var(--hairline)]">
        <div className="mx-auto flex min-h-[84px] max-w-[1280px] items-center gap-4 px-[22px] md:px-10">
          <Link href="/" className="flex min-h-[56px] items-center gap-3">
            <img src={brand.logo.mark} alt="" className="h-11 w-11" />
            <span className="whitespace-nowrap text-[1.15rem] font-extrabold tracking-[-0.02em] max-[379px]:hidden">{brand.name}</span>
          </Link>
          <div className="ml-auto flex items-center gap-2">{right}</div>
        </div>
      </header>
      {children}
    </div>
  );
}

function Dashboard({ name, onLogout }: { name: string; onLogout: () => void }) {
  const [tab, setTab] = useState<TabKey>("calls");
  const overview = trpc.admin.overview.useQuery(undefined, { refetchInterval: 30000 });
  const data = overview.data;
  const waiting = data?.calls.filter(c => c.status === "requested").length ?? 0;

  const tabs: { key: TabKey; label: string; count?: number }[] = [
    { key: "calls", label: "Calls", count: waiting || undefined },
    { key: "projects", label: "Projects", count: data?.projects.length },
    { key: "status", label: "Status & CV" },
  ];

  return (
    <Shell
      right={
        <>
          <span className="muted hidden md:inline">{name}</span>
          <Link href="/" className="btn btn-quiet max-sm:!hidden">
            View site
          </Link>
          <button type="button" className="btn btn-quiet" onClick={onLogout}>
            Sign out
          </button>
        </>
      }
    >
      <main className="mx-auto max-w-[1280px] px-[22px] pb-24 pt-8 md:px-10 md:pt-12">
        <div className="no-scrollbar -mx-[22px] flex gap-2 overflow-x-auto px-[22px] md:mx-0 md:px-0" role="tablist" aria-label="Dashboard sections">
          {tabs.map(t => (
            <button key={t.key} type="button" role="tab" className="tab" aria-selected={tab === t.key} onClick={() => setTab(t.key)}>
              {t.label}
              {t.count ? <span className="count">{t.count}</span> : null}
            </button>
          ))}
        </div>
        <div className="mt-8">
          {!data ? (
            <div className="glass h-[360px] animate-pulse" aria-busy="true" />
          ) : tab === "calls" ? (
            <AdminCalls calls={data.calls} />
          ) : tab === "projects" ? (
            <AdminProjects projects={data.projects} />
          ) : (
            <AdminStatus profile={data.profile} />
          )}
        </div>
      </main>
    </Shell>
  );
}

export default function Admin() {
  const { user, loading, logout } = useAuth();
  usePageTitle(`Dashboard — ${brand.name}`);

  if (loading) {
    return (
      <Shell>
        <div className="mx-auto max-w-[560px] px-[22px] py-24">
          <div className="glass h-[280px] animate-pulse" />
        </div>
      </Shell>
    );
  }

  if (!user) {
    return (
      <Shell>
        <main className="mx-auto max-w-[560px] px-[22px] py-16 md:py-24">
          <div className="glass p-8 md:p-10">
            <h1 className="display text-[40px] md:text-[52px]">Dashboard</h1>
            <button type="button" className="btn btn-amber mt-8 w-full" onClick={() => startLogin()}>
              Sign in with Manus
            </button>
          </div>
        </main>
      </Shell>
    );
  }

  if (user.role !== "admin") {
    return (
      <Shell
        right={
          <button type="button" className="btn btn-quiet" onClick={() => logout()}>
            Sign out
          </button>
        }
      >
        <main className="mx-auto max-w-[560px] px-[22px] py-16 md:py-24">
          <div className="glass p-8 md:p-10">
            <h1 className="display text-[36px] md:text-[48px]">Owner only</h1>
            <p className="mt-4 text-[1.05rem]">
              You're signed in as {user.name || user.email || "a visitor"}. Only the owner of this site can open the dashboard.
            </p>
            <Link href="/" className="btn btn-cyan mt-8 w-full">
              Back to the portfolio
            </Link>
          </div>
        </main>
      </Shell>
    );
  }

  return <Dashboard name={user.name || user.email || "Owner"} onLogout={() => logout()} />;
}
