import Link from 'next/link';
import { type AuditEvent, type CollectionsReport, formatNaira } from '@loan-platform/api-client';
import { currentUser, serverApi } from '@/lib/api';
import { ACTIVITY_LABELS } from '@/lib/activity-labels';

const greeting = (hour: number) => (hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening');

export default async function OverviewPage() {
  const [api, me] = await Promise.all([serverApi(), currentUser()]);
  const can = (permission: string) => me.permissions.includes(permission);

  const [report, waiting, activity] = await Promise.all([
    can('loans.read') ? api.collections() : Promise.resolve<CollectionsReport | null>(null),
    can('loans.read') ? api.applications({ status: 'submitted' }) : Promise.resolve([]),
    can('audit.read') ? api.auditEvents(30) : Promise.resolve<AuditEvent[]>([]),
  ]);

  const hour = Number(new Intl.DateTimeFormat('en-GB', { hour: 'numeric', hourCycle: 'h23', timeZone: me.tenant.timezone }).format(new Date()));
  const today = new Intl.DateTimeFormat('en-NG', { dateStyle: 'full', timeZone: me.tenant.timezone }).format(new Date());
  const stamp = new Intl.DateTimeFormat('en-NG', { dateStyle: 'medium', timeStyle: 'short', timeZone: me.tenant.timezone });
  const firstName = me.user.fullName.split(' ')[0];

  const recent = activity.filter((event) => !event.action.startsWith('auth.')).slice(0, 8);
  const dueToday = report?.rows.filter((row) => row.dueTodayKobo !== '0') ?? [];
  const late = report?.rows.filter((row) => row.daysOverdue > 0).slice(0, 5) ?? [];

  const actions = [
    ...(can('borrowers.manage') ? [{ href: '/borrowers/new', label: 'Add borrower' }] : []),
    ...(can('loans.apply') ? [{ href: '/applications/new', label: 'Start application' }] : []),
    ...(can('loans.read') ? [{ href: '/loans', label: 'Find a loan' }] : []),
    ...(can('reports.read') ? [{ href: '/reports/collected', label: 'Money collected' }] : []),
  ];

  return (
    <>
      <div className="page-head">
        <div>
          <h1 className="page-title">
            {greeting(hour)}, {firstName}
          </h1>
          <p className="page-status">{today}</p>
        </div>
      </div>

      {actions.length > 0 && (
        <nav className="quick-actions" aria-label="Quick actions">
          {actions.map((action) => (
            <Link key={action.href} className="button button-quiet" href={action.href}>
              {action.label}
            </Link>
          ))}
        </nav>
      )}

      {report && (
        <dl className="summary">
          <div>
            <dt>Due today</dt>
            <dd>{formatNaira(report.dueTodayKobo)}</dd>
          </div>
          <div>
            <dt>Overdue</dt>
            <dd className={report.overdueKobo === '0' ? undefined : 'amount-overdue'}>{formatNaira(report.overdueKobo)}</dd>
          </div>
          <div>
            <dt>Active loans</dt>
            <dd>{report.activeLoans}</dd>
          </div>
          <div>
            <dt>Over 30 days late</dt>
            <dd>{report.par30Percent}%</dd>
          </div>
        </dl>
      )}

      <div className="overview-grid">
        {report && (
          <section className="panel">
            <div className="panel-head">
              <h2 className="panel-title">Due today</h2>
              <Link href="/collections?view=today">See all</Link>
            </div>
            {dueToday.length === 0 ? (
              <p className="panel-empty">No repayments are due today.</p>
            ) : (
              <ul className="row-list">
                {dueToday.slice(0, 5).map((row) => (
                  <li key={row.loanId}>
                    <Link href={`/loans/${row.loanId}`}>{row.borrowerName}</Link>
                    <span className="row-list-amount">{formatNaira(row.dueTodayKobo)}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}

        {report && (
          <section className="panel">
            <div className="panel-head">
              <h2 className="panel-title">Most overdue</h2>
              <Link href="/collections">See all</Link>
            </div>
            {late.length === 0 ? (
              <p className="panel-empty">Nobody is behind on repayments.</p>
            ) : (
              <ul className="row-list">
                {late.map((row) => (
                  <li key={row.loanId}>
                    <span>
                      <Link href={`/loans/${row.loanId}`}>{row.borrowerName}</Link>
                      <span className="row-list-meta">
                        {row.daysOverdue} {row.daysOverdue === 1 ? 'day' : 'days'} late
                      </span>
                    </span>
                    <span className="row-list-amount amount-overdue">{formatNaira(row.overdueKobo)}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}

        {can('loans.read') && (
          <section className="panel">
            <div className="panel-head">
              <h2 className="panel-title">Waiting for a decision</h2>
              <Link href="/applications?status=submitted">See all</Link>
            </div>
            {waiting.length === 0 ? (
              <p className="panel-empty">No applications are waiting.</p>
            ) : (
              <ul className="row-list">
                {waiting.slice(0, 5).map((application) => (
                  <li key={application.id}>
                    <span>
                      <Link href={`/applications/${application.id}`}>{application.borrowerName}</Link>
                      <span className="row-list-meta">
                        {application.reference}
                        {application.kind === 'existing' ? ', moving from paper' : ''}
                      </span>
                    </span>
                    <span className="row-list-amount">{formatNaira(application.principalKobo)}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}

        {recent.length > 0 && (
          <section className="panel">
            <div className="panel-head">
              <h2 className="panel-title">Recent activity</h2>
            </div>
            <ul className="row-list row-list-activity">
              {recent.map((event) => (
                <li key={event.id}>
                  <span>
                    {event.actorName
                      ? `${event.actorName}: ${(ACTIVITY_LABELS[event.action] ?? event.action).toLowerCase()}`
                      : (ACTIVITY_LABELS[event.action] ?? event.action)}
                  </span>
                  <time className="row-list-meta" dateTime={event.createdAt}>
                    {stamp.format(new Date(event.createdAt))}
                  </time>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </>
  );
}
