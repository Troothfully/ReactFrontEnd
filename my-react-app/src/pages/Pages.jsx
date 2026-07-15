import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'

const formatMoney = (amount) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount)

export function Home({ account, loading }) {
  return (
    <section className="home-screen">
      <p className="eyebrow">BANKAPP</p>
      <h1>Simple banking, all in one place.</h1>
      <p className="screen-lead">Create an account to get started, or view the details of your existing account.</p>
      <div className="home-actions">
        <Link className="primary-button" to="/create-account">Create Account</Link>
        <Link className="secondary-button" to="/account">View Account</Link>
      </div>
      {loading && <p className="account-notice">Loading your account…</p>}
      {account && <p className="account-notice">Account ready: {account.id} · {account.name}</p>}
    </section>
  )
}

export function CreateAccount({ onCreate }) {
  const navigate = useNavigate()
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const submit = async (event) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    setSubmitting(true)
    setError('')
    try {
      await onCreate({ name: form.get('name'), email: form.get('email'), accountType: form.get('accountType') })
      navigate('/account')
    } catch (requestError) { setError(requestError.message) } finally { setSubmitting(false) }
  }
  return <section className="form-screen"><p className="eyebrow">NEW ACCOUNT</p><h1>Create your account</h1><p className="screen-lead">Enter your details below to open a BankApp account.</p><form onSubmit={submit}><label>Name<input name="name" required placeholder="Your full name" /></label><label>Email<input name="email" type="email" required placeholder="you@example.com" /></label><label>Account Type<select name="accountType" defaultValue="Checking"><option>Checking</option><option>Savings</option><option>Business</option></select></label>{error && <p className="form-error">{error}</p>}<button className="primary-button" type="submit" disabled={submitting}>{submitting ? 'Creating…' : 'Submit'}</button></form></section>
}

export function AccountDetails({ account, loading, onRetry }) {
  if (loading) return <Loading />
  if (!account) return <EmptyAccount />
  return <section className="details-screen"><div className="screen-heading"><div><p className="eyebrow">YOUR ACCOUNT</p><h1>Account details</h1></div><span className="account-type">{account.accountType ?? account.type}</span></div><div className="details-card"><div><span>Account ID</span><strong>{account.id}</strong></div><div><span>User Name</span><strong>{account.name}</strong></div><div><span>Balance</span><strong>{formatMoney(account.balance)}</strong></div></div><div className="detail-actions"><Link className="primary-button" to="/deposit">Deposit</Link><Link className="secondary-button" to="/withdraw">Withdraw</Link><Link className="tertiary-button" to="/transactions">View Transactions</Link><button className="retry-button" type="button" onClick={() => onRetry()}>Refresh</button></div></section>
}

export function MoneyForm({ account, kind, onSubmit }) {
  const navigate = useNavigate()
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  if (!account) return <EmptyAccount />
  const submit = async (event) => { event.preventDefault(); const amount = Number(new FormData(event.currentTarget).get('amount')); if (amount <= 0) return; setSubmitting(true); setError(''); try { await onSubmit(amount); navigate('/account') } catch (requestError) { setError(requestError.message) } finally { setSubmitting(false) } }
  const title = kind === 'Deposit' ? 'Deposit money' : 'Withdraw money'
  return <section className="form-screen"><p className="eyebrow">{kind.toUpperCase()}</p><h1>{title}</h1><p className="screen-lead">Enter the amount you’d like to {kind.toLowerCase()}.</p><form onSubmit={submit}><label>Amount<input name="amount" type="number" min="0.01" step="0.01" required placeholder="0.00" /></label>{error && <p className="form-error">{error}</p>}<button className="primary-button" type="submit" disabled={submitting}>{submitting ? 'Submitting…' : 'Submit'}</button></form></section>
}

export function Transactions({ account, loading, loadTransactions }) {
  const [transactions, setTransactions] = useState([])
  const [error, setError] = useState('')
  const [loaded, setLoaded] = useState(false)
  useEffect(() => { if (!account) return; loadTransactions().then((data) => { setTransactions(data); setLoaded(true) }).catch((requestError) => { setError(requestError.message); setLoaded(true) }) }, [account, loadTransactions])
  if (loading) return <Loading />
  if (!account) return <EmptyAccount />
  if (!loaded) return <Loading />
  return <section className="transactions-screen"><p className="eyebrow">ACCOUNT ACTIVITY</p><h1>Transaction history</h1><p className="screen-lead">A record of deposits and withdrawals for this account.</p>{error && <p className="form-error">{error}</p>}<div className="table-wrap"><table><thead><tr><th>Transaction ID</th><th>Type</th><th>Amount</th><th>Date</th></tr></thead><tbody>{transactions.length ? transactions.map((transaction) => <tr key={transaction.id}><td>{transaction.id}</td><td><span className={`type-badge ${transaction.type.toLowerCase()}`}>{transaction.type}</span></td><td>{formatMoney(transaction.amount)}</td><td>{transaction.date}</td></tr>) : <tr><td colSpan="4" className="empty-row">No transactions yet.</td></tr>}</tbody></table></div><Link className="tertiary-button" to="/account">Back to account</Link></section>
}

function EmptyAccount() { return <section className="empty-screen"><h1>No account found</h1><p>Create an account first to view account details and transactions.</p><Link className="primary-button" to="/create-account">Create Account</Link></section> }
function Loading() { return <section className="empty-screen"><h1>Loading account…</h1></section> }
