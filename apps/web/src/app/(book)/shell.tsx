'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { SignOutButton } from './sign-out-button';

export interface NavGroup {
  label: string;
  links: { href: string; label: string }[];
}

const isCurrent = (pathname: string, href: string) =>
  href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`);

function NavLinks({ groups, pathname }: { groups: NavGroup[]; pathname: string }) {
  return groups.map((group) => (
    <div className="nav-group" key={group.label}>
      <p className="nav-group-label">{group.label}</p>
      {group.links.map(({ href, label }) => (
        <Link key={href} href={href} aria-current={isCurrent(pathname, href) ? 'page' : undefined}>
          {label}
        </Link>
      ))}
    </div>
  ));
}

export function Shell({
  lender,
  user,
  groups,
  children,
}: {
  lender: string;
  user: string;
  groups: NavGroup[];
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const current = groups.flatMap((group) => group.links).find((link) => isCurrent(pathname, link.href));

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    const close = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        toggle.current?.focus();
      }
    };
    document.addEventListener('keydown', close);
    document.body.classList.add('menu-open');
    return () => {
      document.removeEventListener('keydown', close);
      document.body.classList.remove('menu-open');
    };
  }, [open]);

  return (
    <div className="book">
      <header className="topbar no-print">
        <div className="topbar-text">
          <p className="topbar-lender">{lender}</p>
          {current && <p className="topbar-section">{current.label}</p>}
        </div>
        <button
          ref={toggle}
          className="menu-button"
          type="button"
          aria-expanded={open}
          aria-controls="main-menu"
          onClick={() => setOpen(!open)}
        >
          {open ? 'Close' : 'Menu'}
        </button>
      </header>

      <aside className="spine no-print" id="main-menu" data-open={open}>
        <div className="spine-head">
          <p className="spine-lender">{lender}</p>
          <p className="spine-user">{user}</p>
        </div>
        <nav className="spine-nav" aria-label="Main">
          <NavLinks groups={groups} pathname={pathname} />
        </nav>
        <div className="spine-foot">
          <p className="spine-user spine-user-small">Signed in as {user}</p>
          <SignOutButton />
        </div>
      </aside>
      {open && <div className="scrim no-print" onClick={() => setOpen(false)} aria-hidden="true" />}

      <main className="page">{children}</main>
    </div>
  );
}
