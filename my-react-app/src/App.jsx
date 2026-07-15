import { useCallback, useEffect, useState } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router'
import Header from './components/Header/Header'
import { createAccount, deposit, getAccount, getTransactions, withdraw } from './api/accounts'
import { AccountDetails, CreateAccount, Home, MoneyForm, Transactions } from './pages/Pages'
import './App.css'

const storedAccountId = () => localStorage.getItem('bankapp-account-id')

function App() {
  const [account, setAccount] = useState(null)
  const [loading, setLoading] = useState(Boolean(storedAccountId()))
  const [error, setError] = useState('')

  const loadAccount = useCallback(async (id = storedAccountId()) => {
    if (!id) return null
    setLoading(true)
    setError('')
    try {
      const data = await getAccount(id)
      setAccount(data)
      return data
    } catch (requestError) {
      setError(requestError.message)
      return null
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    const id = storedAccountId()
    if (!id) return undefined
    const timer = setTimeout(() => { loadAccount(id) }, 0)
    return () => clearTimeout(timer)
  }, [loadAccount])

  const handleCreate = async (payload) => {
    const data = await createAccount(payload)
    localStorage.setItem('bankapp-account-id', data.id)
    setAccount(data)
  }

  const handleMoney = async (type, amount) => {
    const request = type === 'Deposit' ? deposit : withdraw
    const data = await request(account.id, amount)
    setAccount((current) => ({
      ...current,
      ...data,
      name: data.name ?? current.name,
      email: data.email ?? current.email,
      accountType: data.accountType ?? current.accountType,
      type: data.type ?? current.type,
    }))
  }

  const loadTransactions = () => getTransactions(account.id)

  return <BrowserRouter><Header /><main>
    {error && <div className="api-error" role="alert">{error}</div>}
    <Routes>
      <Route path="/" element={<Home account={account} loading={loading} />} />
      <Route path="/create-account" element={<CreateAccount onCreate={handleCreate} />} />
      <Route path="/account" element={<AccountDetails account={account} loading={loading} onRetry={loadAccount} />} />
      <Route path="/deposit" element={<MoneyForm account={account} kind="Deposit" onSubmit={(amount) => handleMoney('Deposit', amount)} />} />
      <Route path="/withdraw" element={<MoneyForm account={account} kind="Withdraw" onSubmit={(amount) => handleMoney('Withdraw', amount)} />} />
      <Route path="/transactions" element={<Transactions account={account} loading={loading} loadTransactions={loadTransactions} />} />
      <Route path="*" element={<Home account={account} loading={loading} />} />
    </Routes>
  </main></BrowserRouter>
}

export default App
