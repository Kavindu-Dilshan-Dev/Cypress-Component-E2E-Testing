import { useState } from 'react'

export default function LoginForm({ onSubmit }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!username || !password) {
      setError('Username and password are required')
      return
    }
    setError('')
    onSubmit?.({ username, password })
  }

  return (
    <form className="login-form" data-cy="login-form" onSubmit={handleSubmit}>
      <input
        data-cy="username"
        name="username"
        placeholder="Username"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
      />
      <input
        data-cy="password"
        name="password"
        type="password"
        placeholder="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      {error && (
        <p data-cy="error" className="error">
          {error}
        </p>
      )}
      <button data-cy="submit" type="submit">
        Log in
      </button>
    </form>
  )
}
