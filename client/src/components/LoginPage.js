// LoginPage.js
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './LoginPage.css';

function LoginPage({ setUser }) {
  const [showLogin, setShowLogin] = useState(true);
  const navigate = useNavigate();

  // Login logic
  const handleLogin = async (email, password) => {
    try {
      const res = await fetch('http://localhost:5000/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Login failed');
      setUser(data.user);
      if (data.user.role === 'student') {
        navigate('/student');
      } else {
        navigate('/upload');
      }
    } catch (err) {
      alert('Login failed: ' + (err.message || 'Server error'));
    }
  };

  // Register logic
  const handleRegister = async (email, password, role) => {
    try {
      const res = await fetch('http://localhost:5000/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, role }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Registration failed');
      alert('Registration successful! Please log in.');
      setShowLogin(true); // Switch to login after registration
    } catch (err) {
      alert('Registration failed: ' + (err.message || 'Server error'));
    }
  };

  return (
    <div className="login-root">
      <div className="login-left-bg">
        <div className="login-bg-overlay"></div>
        <div className="login-welcome-centered">
          <h1>Welcome to College Knowledge Vault</h1>
          <p>Access and share study materials with your peers!</p>
        </div>
      </div>
      <div className="login-right">
        {showLogin ? (
          <LoginForm
            onLogin={handleLogin}
            onShowRegister={() => setShowLogin(false)}
          />
        ) : (
          <RegisterForm
            onRegister={handleRegister}
            onShowLogin={() => setShowLogin(true)}
          />
        )}
      </div>
    </div>
  );
}

function LoginForm({ onLogin, onShowRegister }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  return (
    <form className="login-form" onSubmit={e => { e.preventDefault(); onLogin(email, password); }}>
      <h2>Welcome back!<br />Login to your account</h2>
      <p className="login-subtext">It's nice to see you again. Ready to learn?</p>
      <input
        type="email"
        placeholder="Your email"
        value={email}
        onChange={e => setEmail(e.target.value)}
        required
        autoFocus
      />
      <input
        type="password"
        placeholder="Your password"
        value={password}
        onChange={e => setPassword(e.target.value)}
        required
      />
      <button type="submit" className="login-btn">Log In</button>
      <div className="login-signup">
        Don't have an account?{' '}
        <button type="button" className="link-btn" onClick={onShowRegister}>Sign up</button>
      </div>
    </form>
  );
}

function RegisterForm({ onRegister, onShowLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('student');
  return (
    <form className="login-form" onSubmit={e => { e.preventDefault(); onRegister(email, password, role); }}>
      <h2>Create your account</h2>
      <p className="login-subtext">Join the community and start learning!</p>
      <input
        type="email"
        placeholder="Your email"
        value={email}
        onChange={e => setEmail(e.target.value)}
        required
        autoFocus
      />
      <input
        type="password"
        placeholder="Create a password"
        value={password}
        onChange={e => setPassword(e.target.value)}
        required
      />
      <select value={role} onChange={e => setRole(e.target.value)} style={{ marginBottom: '1em' }}>
        <option value="student">Student</option>
        <option value="faculty">Uploader</option>
      </select>
      <button type="submit" className="login-btn">Register</button>
      <div className="login-signup">
        Already have an account?{' '}
        <button type="button" className="link-btn" onClick={onShowLogin}>Log in</button>
      </div>
    </form>
  );
}

export default LoginPage;
