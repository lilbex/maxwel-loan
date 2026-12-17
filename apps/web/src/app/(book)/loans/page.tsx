import Link from 'next/link';
import { redirect } from 'next/navigation';
import { formatNaira } from '@loan-platform/api-client';
import { currentUser, serverApi } from '@/lib/api';
import { LOAN_STATUS_LABELS, LOAN_TONES } from '@/lib/product-labels';
import { Badge } from '../badge';

export default async function LoansPage() {
  const [api, me] = await Promise.all([serverApi(), currentUser()]);
  if (!me.permissions.includes('loans.read')) redirect('/');
  const loans = await api.loans();

  return (
    <>
      <h1 className="page-title">Loans</h1>
      {loans.length === 0 ? (
        <p className="page-status">No loans yet. A loan appears here once an application is approved.</p>
      ) : (
        <div className="sheet-scroll">
          <table className="sheet sheet-cards">
            <thead>
              <tr>
                <th scope="col">Borrower</th>
                <th scope="col">Reference</th>
                <th scope="col">Product</th>
                <th scope="col">Status</th>
                <th className="amount" scope="col">Amount</th>
              </tr>
            </thead>
            <tbody>
              {loans.map((loan) => (
                <tr key={loan.id}>
                  <td data-label="Borrower">
                    <Link href={`/loans/${loan.id}`}>{loan.borrowerName}</Link>
                  </td>
                  <td data-label="Reference" className="nowrap">{loan.reference}</td>
                  <td data-label="Product">{loan.productName}</td>
                  <td data-label="Status">
                    <Badge tone={LOAN_TONES[loan.status]}>{LOAN_STATUS_LABELS[loan.status]}</Badge>
                  </td>
                  <td data-label="Amount" className="amount">{formatNaira(loan.principalKobo)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
