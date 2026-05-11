// App.js
import React, { useState } from 'react';
import { Route, BrowserRouter as Router, Routes } from 'react-router-dom';
import './App.css';
import LoginPage from './components/LoginPage';
import RegisterPage from './components/RegisterPage';
import StudentPage from './components/StudentPage';
import UploadPage from './components/UploadPage';

function App() {
  const [user, setUser] = useState(null);

  const handleLogout = () => setUser(null);

  return (
    <Router>
      <Routes>
        <Route path="/" element={<LoginPage setUser={setUser} />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/upload" element={user ? <UploadPage user={user} onLogout={handleLogout} />: <LoginPage setUser={setUser} />} />
        <Route path="/student" element={user ? <StudentPage user={user} onLogout={handleLogout} />: <LoginPage setUser={setUser} />} />
      </Routes>
    </Router>
  );
}

export default App;
