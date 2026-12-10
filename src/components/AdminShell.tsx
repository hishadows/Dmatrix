"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { useLang, type DictKey } from "@/lib/i18n";
import { useStore } from "@/lib/store";
import { Icon, type IconName } from "./icons";
import { ButtonLink, LangToggle, Logo, cx } from "./ui";

const NAV: { key: DictKey; icon: IconName; href: string }[] = [
  { key: "home", icon: "home", href: "/admin" },
  { key: "students", icon: "students", href: "/admin/students" },
  { key: "fees", icon: "fees", href: "/admin/fees" },
  { key: "batches", icon: "batches", href: "/admin/batches" },
  { key: "more", icon: "more", href: "/admin/more" },
];

function isActive(path: string, href: string) {
  if (href === "/admin") return path === "/admin";
  if (href === "/admin/students") return path.startsWith("/admin/student");
  return path.startsWith(href);
}

export function AdminShell({ children }: { children: ReactNode }) {
  const { t } = useLang();
  const { ready, admin } = useStore();
  const path = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (ready && !admin) router.replace("/admin/login");
  }, [ready, admin, router]);

  if (!ready || !admin) {
    return <div className="flex min-h-screen items-center justify-center text-muted">Loading…</div>;
  }

  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col gap-1 border-r border-line bg-panel-2 px-3.5 py-5 md:flex">
        <Link href="/admin" className="flex items-center gap-2.5 px-1.5 pb-4">
          <Logo size={48} />
          <div>
            <p className="font-extrabold">DMatrix</p>
            <p className="text-xs text-muted">Admin</p>
          </div>
        </Link>
        <ButtonLink href="/admin/students/new" kind="primary" className="mb-3.5">
          <Icon name="plus" size={18} strokeWidth={2.4} />
          {t("addStudent")}
        </ButtonLink>
        {NAV.map((n) => (
          <Link
            key={n.href}
            href={n.href}
            aria-current={isActive(path, n.href) ? "page" : undefined}
            className={cx(
              "flex min-h-11 items-center gap-3 rounded-xl px-3 text-[15px] font-semibold",
              isActive(path, n.href) ? "bg-line text-gold" : "text-soft hover:bg-panel",
            )}
          >
            <Icon name={n.icon} />
            {t(n.key)}
          </Link>
        ))}
        <div className="flex-1" />
        <LangToggle className="self-start" />
      </aside>

      <main className="flex min-w-0 flex-1 flex-col gap-5 px-4 pb-28 pt-4 md:gap-6 md:px-10 md:pb-12 md:pt-8">{children}</main>

      <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-line bg-panel-2 px-1 pb-[max(14px,env(safe-area-inset-bottom))] pt-2 md:hidden">
        {NAV.map((n) => (
          <Link
            key={n.href}
            href={n.href}
            aria-current={isActive(path, n.href) ? "page" : undefined}
            className={cx("flex min-h-11 flex-col items-center justify-center gap-1 text-[11px] font-semibold", isActive(path, n.href) ? "text-gold" : "text-muted")}
          >
            <Icon name={n.icon} size={22} />
            {t(n.key)}
          </Link>
        ))}
      </nav>
    </div>
  );
}

/** Page header: big title on desktop, compact bar on phones. */
export function PageHeader({ title, sub, actions, back }: { title: string; sub?: string; actions?: ReactNode; back?: string }) {
  const { t } = useLang();
  return (
    <>
      <div className="flex items-center gap-2.5 md:hidden">
        {back ? (
          <Link href={back} aria-label={t("back")} className="flex size-11 items-center justify-center rounded-xl bg-panel">
            <Icon name="back" />
          </Link>
        ) : (
          <Logo size={40} />
        )}
        <h1 className="flex-1 truncate text-lg font-bold">{title}</h1>
        <LangToggle />
      </div>
      <div className="hidden flex-wrap items-end justify-between gap-4 md:flex">
        <div className="flex flex-col gap-1.5">
          {back && (
            <Link href={back} className="inline-flex items-center gap-1 text-sm font-semibold text-gold">
              <Icon name="back" size={16} />
              {t("back")}
            </Link>
          )}
          <h1 className="font-display text-[32px] font-extrabold">{title}</h1>
          {sub && <p className="text-[15px] text-muted">{sub}</p>}
        </div>
        {actions && <div className="flex flex-wrap gap-2.5">{actions}</div>}
      </div>
      {sub && <p className="-mt-2 text-sm text-muted md:hidden">{sub}</p>}
    </>
  );
}
