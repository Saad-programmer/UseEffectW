// App.jsx
import React, { useState, useEffect } from 'react';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import { database as initialDatabase } from './database';
import './App.css';

function App() {
  // etats principaux
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [database, setDatabase] = useState(initialDatabase);

  // useEffect pour verifier la session au chargement de l'app
  useEffect(() => {
    console.log("App chargee - Verification de session");
    
    // Recuperer l'email de l'utilisateur dans sessionStorage
    const savedEmail = sessionStorage.getItem("SignUser");
    
    if (savedEmail) {
      // Chercher l'utilisateur dans la base de donnees
      const user = database.users.find(u => u.email === savedEmail);
      if (user) {
        setCurrentUser(user);
        setIsLoggedIn(true);
        console.log("Utilisateur reconnecte:", user.name);
      }
    }
  }, []); // Tableau vide = execute une seule fois au montage

  // Fonction de connexion
  const handleLogin = (user) => {
    console.log("Connexion de:", user.name);
    setCurrentUser(user);
    setIsLoggedIn(true);
    sessionStorage.setItem("SignUser", user.email);
  };

  // Fonction de deconnexion
  const handleLogout = () => {
    console.log("Deconnexion");
    setIsLoggedIn(false);
    setCurrentUser(null);
    sessionStorage.removeItem("SignUser");
  };

  // Fonction de mise a jour utilisateur (après transfert)
  const handleUpdateUser = (updatedUser) => {
    console.log("Mise a jour utilisateur:", updatedUser.name);
    setCurrentUser(updatedUser);
    
    // Mettre a jour la base de donnees
    const updatedDatabase = { ...database };
    const userIndex = updatedDatabase.users.findIndex(u => u.id === updatedUser.id);
    if (userIndex !== -1) {
      updatedDatabase.users[userIndex] = updatedUser;
      setDatabase(updatedDatabase);
      sessionStorage.setItem("database", JSON.stringify(updatedDatabase));
    }
  };

  // Affichage conditionnel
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
        Deconnexion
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