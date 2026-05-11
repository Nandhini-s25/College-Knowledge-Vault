// RegisterPage.js
import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

function RegisterPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('student');
  const navigate = useNavigate();

  const register = async () => {
    try {
      await axios.post('http://localhost:5000/register', { email, password, role });
      alert('Registered successfully!');
      navigate('/');  // Go back to login
    } catch (err) {
      alert('Registration failed: ' + err.response?.data?.message || 'Server error');
    }
  };

  return (
    <div className="auth-container">
      <h2>Register</h2>
      <input type="email" placeholder="Email" onChange={e => setEmail(e.target.value)} />
      <input type="password" placeholder="Password" onChange={e => setPassword(e.target.value)} />
      <select onChange={e => setRole(e.target.value)}>
        <option value="student">Student</option>
        <option value="faculty">Uploader</option>
      </select>
      <button onClick={register}>Register</button>
    </div>
  );
}

export default RegisterPage;
