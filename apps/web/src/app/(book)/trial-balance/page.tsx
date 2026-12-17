import { redirect } from 'next/navigation';
import { formatNaira } from '@loan-platform/api-client';
import { currentUser, serverApi } from '@/lib/api';


export default async function TrialBalancePage({ searchParams }: { searchParams: Promise<{ asOf?: string }> }) {
  const { asOf } = await searchParams;
  const [api, me] = await Promise.all([serverApi(), currentUser()]);

  if (!me.permissions.includes('ledger.read')) redirect('/');
  const report = await api.trialBalance(asOf || undefined);

  const longDate = new Intl.DateTimeFormat('en-NG', { dateStyle: 'long', timeZone: 'UTC' });

  return (
    <>
        {report ? (
          <>
            <div className="page-head">
              <h1 className="page-title">Trial balance</h1>
              <form className="range-form as-of-form no-print" action="/trial-balance">
                <label className="field">
                  As of
                  <input name="asOf" type="date" defaultValue={report.asOf} required />
                </label>
                <button className="button button-quiet" type="submit">
                  Show
                </button>
              </form>
            </div>
            <p className="page-status" data-state={report.balanced ? 'on' : 'off'}>
              {report.totalDebitKobo === '0'
                ? 'No journal entries on or before this date.'
                : report.balanced
                  ? `Debits and credits match as of ${longDate.format(new Date(report.asOf))}.`
                  : `Debits and credits do not match as of ${longDate.format(new Date(report.asOf))}. Do not close the month until this is resolved.`}
            </p>

            <div className="sheet-scroll">
            <table className="sheet">
              <thead>
                <tr>
                  <th className="code" scope="col">Code</th>
                  <th scope="col">Account</th>
                  <th className="amount" scope="col">Debit</th>
                  <th className="amount" scope="col">Credit</th>
                </tr>
              </thead>
              <tbody>
                {report.rows.map((row) => (
                  <tr key={row.code}>
                    <td className="code">{row.code}</td>
                    <td>{row.name}</td>
                    <td className="amount">{row.debitKobo === '0' ? '' : formatNaira(row.debitKobo)}</td>
                    <td className="amount">{row.creditKobo === '0' ? '' : formatNaira(row.creditKobo)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <td className="code" />
                  <td>Total</td>
                  <td className="amount">{formatNaira(report.totalDebitKobo)}</td>
                  <td className="amount">{formatNaira(report.totalCreditKobo)}</td>
                </tr>
              </tfoot>
            </table>
            </div>
          </>
        ) : null}
    </>
  );
}
