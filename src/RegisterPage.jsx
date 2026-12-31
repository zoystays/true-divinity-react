import { useState } from 'react';

export default function RegisterPage({ onNavigateHome }) {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [statusMsg, setStatusMsg] = useState({ type: '', text: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!firstName.trim() || !lastName.trim() || !email.trim() || !password.trim()) {
      setStatusMsg({ type: 'error', text: 'Please fill in all fields.' });
      return;
    }

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          email: email.trim().toLowerCase(),
          password,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatusMsg({ type: 'error', text: data.error || 'Registration failed.' });
        return;
      }

      setStatusMsg({
        type: 'success',
        text: `Registration successful for ${data.user.firstName} ${data.user.lastName}! You can now sign in.`,
      });
      setFirstName('');
      setLastName('');
      setEmail('');
      setPassword('');
    } catch {
      setStatusMsg({ type: 'error', text: 'Unable to reach the server. Please try again.' });
    }
  };

  return (
    <main style={{ backgroundColor: '#f8fafc', paddingBottom: '64px' }}>
      <section className="author-banner">
        <div className="author-banner-content">
          <h1>Register / Login</h1>
          <p className="breadcrumb">
            <button type="button" className="breadcrumb-link" onClick={onNavigateHome}>
              Home
            </button>
            <span style={{ margin: '0 8px' }}>&gt;</span>
            <span>Registration</span>
          </p>
        </div>
      </section>

      <section style={{ padding: '48px 16px 0' }}>
        <div
          style={{
            maxWidth: '460px',
            margin: '0 auto',
            backgroundColor: '#ffffff',
            borderRadius: '8px',
            padding: '32px',
            boxShadow: '0 10px 30px rgba(15, 23, 42, 0.08)',
            border: '1px solid #e2e8f0',
          }}
        >
          <h2 style={{ fontSize: '20px', fontWeight: 700, color: '#0f172a', marginBottom: '20px' }}>
            Register Here
          </h2>

          {statusMsg.text && (
            <div
              style={{
                padding: '10px 12px',
                borderRadius: '6px',
                marginBottom: '16px',
                fontSize: '13.5px',
                fontWeight: 600,
                backgroundColor: statusMsg.type === 'success' ? '#dcfce7' : '#fee2e2',
                color: statusMsg.type === 'success' ? '#166534' : '#991b1b',
              }}
            >
              {statusMsg.text}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <input
              type="text"
              placeholder="First Name"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              required
              style={{ padding: '10px 12px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
            />
            <input
              type="text"
              placeholder="Last Name"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              required
              style={{ padding: '10px 12px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
            />
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              style={{ padding: '10px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', backgroundColor: '#eef4ff' }}
            />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              style={{ padding: '10px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', backgroundColor: '#eef4ff' }}
            />
            <button
              type="submit"
              style={{
                padding: '12px',
                borderRadius: '6px',
                backgroundColor: '#ff6600',
                color: '#ffffff',
                fontWeight: 700,
              }}
            >
              REGISTER
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}
