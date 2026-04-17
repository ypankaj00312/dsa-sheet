import React, { useEffect, useState } from 'react';
import Login from './components/Login';
import DsaSheet from './components/DsaSheet';
import './App.css';

function App() {
  const [token, setToken] = useState(localStorage.getItem('dsa_token'));
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('dsa_user')) || null);

  useEffect(() => {
    setToken(localStorage.getItem('dsa_token'));
    setUser(JSON.parse(localStorage.getItem('dsa_user')) || null);
  }, []);

  const handleLogin = ({ token, user }) => {
    localStorage.setItem('dsa_token', token);
    localStorage.setItem('dsa_user', JSON.stringify(user));
    setToken(token);
    setUser(user);
  };

  const handleLogout = () => {
    localStorage.removeItem('dsa_token');
    localStorage.removeItem('dsa_user');
    setToken(null);
    setUser(null);
  };

  return (
    <div className="app-shell">
      <header className="app-header">
        <h1>DSA Sheet</h1>
        {user && (
          <div className="user-bar">
            <span>{user.name}</span>
            <button onClick={handleLogout}>Logout</button>
          </div>
        )}
      </header>
      <main>
        {token ? <DsaSheet token={token} /> : <Login onLogin={handleLogin} />}
      </main>
    </div>
  );
}

export default App;
