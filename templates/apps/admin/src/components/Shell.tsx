"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogoutButton } from "@/components/live/LogoutButton";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import type { Session } from "@/lib/session";
import { hasPermission, type Permission } from "@{{SIGLA}}/shared";

/** Itens do menu. `permission` filtra por hasPermission (regra no shared). */
const NAV_ITEMS: Array<{ href: string; label: string; permission?: Permission }> = [
  { href: "/", label: "Dashboard" },
  // { href: "/items", label: "Itens", permission: "items.read" },
  { href: "/users", label: "Usuários", permission: "users.manage" },
  { href: "/settings/roles", label: "Papéis e permissões", permission: "roles.manage" },
  { href: "/profile", label: "Meu perfil" },
];

/** A marca: quadrado escuro com triângulo e sol (troque pelo símbolo do projeto). */
function Brand() {
  return (
    <a href="/" className="flex items-center gap-2.5 whitespace-nowrap text-[16px] font-extrabold text-ink-deep max-[370px]:gap-2 max-[370px]:text-[14px]">
      <span className="grid h-[30px] w-[30px] shrink-0 place-items-center rounded-lg bg-ink" aria-hidden="true">
        <span className="h-0 w-0 border-x-[7px] border-b-[8px] border-x-transparent border-b-[#fafbf8] drop-shadow-[3px_3px_0_rgb(var(--c-sun))]" />
      </span>
      {/* Telefone bem estreito: só a marca, para o tema e o "Sair" caberem. */}
      <span className="max-[400px]:sr-only">{{NAME}}</span>
    </a>
  );
}

function isCurrent(pathname: string, href: string): boolean {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

export function Shell({
  session,
  title,
  subtitle,
  children,
}: {
  session: Session;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname() ?? "/";
  const visibleItems = NAV_ITEMS.filter(
    (item) => !item.permission || hasPermission(session.user, item.permission),
  );

  return (
    <div className="flex min-h-screen bg-paper">
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 border-r border-line bg-surface lg:flex lg:flex-col">
        <div className="px-5 py-5">
          <Brand />
        </div>

        <nav className="flex-1 space-y-1 px-3 pt-2">
          {visibleItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isCurrent(pathname, item.href) ? "page" : undefined}
              className={`block rounded-full px-4 py-2 text-[15px] transition-colors ${
                isCurrent(pathname, item.href)
                  ? "bg-accent-50 font-bold text-ink-deep"
                  : "font-medium text-slate-600 hover:bg-sunken hover:text-ink-deep"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* rodapé opcional da sidebar */}
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center gap-3 border-b border-line bg-paper/90 px-4 py-3 backdrop-blur sm:px-6">
          <div className="min-w-0 lg:hidden">
            <Brand />
          </div>

          <div className="ml-auto flex items-center gap-3">
            <ThemeToggle />
            <div className="hidden text-right sm:block">
              <p className="text-sm font-bold leading-tight text-slate-900">
                {session.user.name}
              </p>
              <p className="text-xs text-slate-500">
                {session.user.roleName ?? session.user.role}
              </p>
            </div>
            <LogoutButton />
          </div>
        </header>

        <nav
          aria-label="Menu"
          className="flex items-center gap-1 overflow-x-auto border-b border-line bg-paper px-3 py-2 lg:hidden"
        >
          {visibleItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isCurrent(pathname, item.href) ? "page" : undefined}
              className={`shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm ${
                isCurrent(pathname, item.href) ? "bg-accent-50 font-bold text-ink-deep" : "font-medium text-slate-600"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
          <div className="mb-6">
            <h1 className="text-[clamp(26px,3.2vw,34px)] font-extrabold leading-tight tracking-tight text-heading">
              {title}
            </h1>
            {subtitle && (
              <p className="mt-1.5 max-w-[60ch] text-[15px] text-slate-600">{subtitle}</p>
            )}
          </div>

          {children}
        </main>
      </div>
    </div>
  );
}
