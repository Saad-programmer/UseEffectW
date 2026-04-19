// App.jsx
import React, { useState } from 'react';
import Login from './components/Login.jsx';
import Dashboard from './components/Dashboard.jsx';
import { database as initialDatabase } from './database.js';
import './App.css';

function App() {
  // États principaux
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [database, setDatabase] = useState(initialDatabase);

  // Fonction de connexion
  const handleLogin = (user) => {
    setCurrentUser(user);
    setIsLoggedIn(true);
    sessionStorage.setItem("SignUser", user.email);
  };

  // Fonction de déconnexion
  const handleLogout = () => {
    setIsLoggedIn(false);
    setCurrentUser(null);
    sessionStorage.removeItem("SignUser");
  };

  // Fonction de mise à jour utilisateur
  const handleUpdateUser = (updatedUser) => {
    setCurrentUser(updatedUser);
    
    // Mettre à jour la base de données
    const updatedDatabase = { ...database };
    const userIndex = updatedDatabase.users.findIndex(u => u.id === updatedUser.id);
    if (userIndex !== -1) {
      updatedDatabase.users[userIndex] = updatedUser;
      setDatabase(updatedDatabase);
      sessionStorage.setItem("database", JSON.stringify(updatedDatabase));
    }
  };

  // Vérifier la session au premier chargement
  const savedEmail = sessionStorage.getItem("SignUser");
  if (!isLoggedIn && savedEmail) {
    const user = database.users.find(u => u.email === savedEmail);
    if (user) {
      setIsLoggedIn(true);
      setCurrentUser(user);
    }
  }

  // Rendu conditionnel
  if (!isLoggedIn) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div>
      <button 
        onClick={handleLogout}
        style={{
          position: 'fixed',
          top: '20px',
          right: '20px',
          padding: '10px 20px',
          backgroundColor: '#dc3545',
          color: 'white',
          border: 'none',
          borderRadius: '5px',
          cursor: 'pointer',
          zIndex: 1000
        }}
      >
        Déconnexion
      </button>
      <Dashboard 
        userData={currentUser}
        database={database}
        onUpdateUser={handleUpdateUser}
      />
    </div>
  );
}

export default App;