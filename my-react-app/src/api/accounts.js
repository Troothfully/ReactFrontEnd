const apiBaseUrl = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080/api/accounts'

async function request(path = '', options = {}) {
  const response = await fetch(`${apiBaseUrl}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  })

  if (!response.ok) {
    const message = await response.text()
    throw new Error(message || `Request failed (${response.status})`)
  }

  return response.status === 204 ? null : response.json()
}

export const createAccount = (payload) => request('', { method: 'POST', body: JSON.stringify(payload) })
export const getAccount = (id) => request(`/${id}`)
export const deposit = (id, amount) => request(`/${id}/deposit`, { method: 'POST', body: JSON.stringify({ amount }) })
export const withdraw = (id, amount) => request(`/${id}/withdraw`, { method: 'POST', body: JSON.stringify({ amount }) })
export const getTransactions = (id) => request(`/${id}/transactions`)
