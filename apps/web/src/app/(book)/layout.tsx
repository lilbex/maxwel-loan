import { currentUser } from '@/lib/api';
import { Shell, type NavGroup } from './shell';

export default async function BookLayout({ children }: { children: React.ReactNode }) {
  const me = await currentUser();
  const can = (permission: string) => me.permissions.includes(permission);

  const groups: NavGroup[] = [
    {
      label: 'Daily work',
      links: [
        { href: '/', label: 'Overview' },
        ...(can('loans.read')
          ? [
              { href: '/collections', label: 'Collections' },
              { href: '/repayments', label: 'Repayments' },
            ]
          : []),
      ],
    },
    {
      label: 'Lending',
      links: [
        ...(can('borrowers.read') ? [{ href: '/borrowers', label: 'Borrowers' }] : []),
        ...(can('loans.read')
          ? [
              { href: '/applications', label: 'Applications' },
              { href: '/loans', label: 'Loans' },
            ]
          : []),
      ],
    },
    {
      label: 'Books',
      links: [
        ...(can('reports.read') ? [{ href: '/reports', label: 'Reports' }] : []),
        ...(can('ledger.read') ? [{ href: '/trial-balance', label: 'Trial balance' }] : []),
      ],
    },
    {
      label: 'Setup',
      links: [
        ...(can('products.read') ? [{ href: '/loan-products', label: 'Loan products' }] : []),
        ...(can('loans.read') ? [{ href: '/opening-balances', label: 'Moving from paper' }] : []),
        ...(can('users.read') ? [{ href: '/staff', label: 'Staff' }] : []),
      ],
    },
  ].filter((group) => group.links.length > 0);

  return (
    <Shell lender={me.tenant.name} user={me.user.fullName} groups={groups}>
      {children}
    </Shell>
  );
}
