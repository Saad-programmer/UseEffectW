// components/Login.jsx
import React, { useState } from 'react';
import Header from "./Header.jsx";
import Footer from "./Footer.jsx";
import findUserByMail from '../database.js';

const Login = ({ onLogin }) => {
  // États pour le formulaire
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  // Gestionnaire de soumission
  const handleSubmit = (e) => {
    e.preventDefault();
    
    const user = findUserByMail(email, password);
    
    if (user) {
      onLogin(user);
    } else {
      setError('Email ou mot de passe incorrect');
    }
  };

  return (
    <>
      <Header />
      <section className="hero">
        <div className="hero-content">
          <h1>Connexion</h1>
          <p>
            Accédez à votre E-Wallet en toute sécurité et gérez vos transactions en toute confiance.
          </p>
          <form className="login-form" onSubmit={handleSubmit}>
            <div className="input-group">
              <input
                type="email"
                placeholder="Adresse e-mail"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="input-group">
              <input
                type="password"
                placeholder="Mot de passe"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            {error && <div className="error-message" style={{color: 'red', marginBottom: '15px'}}>{error}</div>}
            <button type="submit" className="btn btn-primary">
              Se connecter
            </button>
          </form>
        </div>
        <div className="hero-image">
          <img src="/src/assets/e-Wallet6.gif" alt="Illustration de connexion"/>
        </div>
      </section>
      <Footer />
    </>
  );
};

export default Login;