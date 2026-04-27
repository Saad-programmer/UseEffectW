// components/Dashboard.jsx
import React, { useState, useEffect } from 'react';
import TransferModal from './TransferModal';
import Header from './Header';
import Footer from './Footer';
import { formatNumber, isCardExpired } from '../utils/helpers';

const Dashboard = ({ userData, database, onUpdateUser }) => {
  // etats pour l'utilisateur et l'UI
  const [currentUser, setCurrentUser] = useState(userData);
  const [showModal, setShowModal] = useState(false);
  const [activeSection, setActiveSection] = useState('overview');
  
  // etats pour les statistiques (valeurs calculees)
  const [totalBalance, setTotalBalance] = useState(0);
  const [monthlyIncome, setMonthlyIncome] = useState(0);
  const [monthlyExpenses, setMonthlyExpenses] = useState(0);
  const [activeCardsCount, setActiveCardsCount] = useState(0);
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [currentDate, setCurrentDate] = useState('');

  // useEffect pour mettre à jour la date au chargement
  useEffect(() => {
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    setCurrentDate(new Date().toLocaleDateString('fr-FR', options));
  }, []);

  // useEffect pour recalculer toutes les stats quand currentUser change
  useEffect(() => {
    if (currentUser && currentUser.wallet) {
      console.log("Recalcul des statistiques pour:", currentUser.name);
      
      // 1. Calcul du solde total
      let balance = 0;
      for (let i = 0; i < currentUser.wallet.cards.length; i++) {
        balance += currentUser.wallet.cards[i].balance;
      }
      setTotalBalance(balance);
      
      // 2. Calcul des revenus
      let income = 0;
      for (let i = 0; i < currentUser.wallet.transactions.length; i++) {
        if (currentUser.wallet.transactions[i].type === "credit") {
          income += currentUser.wallet.transactions[i].amount;
        }
      }
      setMonthlyIncome(income);
      
      // 3. Calcul des depenses
      let expenses = 0;
      for (let i = 0; i < currentUser.wallet.transactions.length; i++) {
        if (currentUser.wallet.transactions[i].type === "debit") {
          expenses += currentUser.wallet.transactions[i].amount;
        }
      }
      setMonthlyExpenses(expenses);
      
      // 4. Comptage des cartes actives
      let activeCards = 0;
      for (let i = 0; i < currentUser.wallet.cards.length; i++) {
        if (isCardExpired(currentUser.wallet.cards[i].expiry)) {
          activeCards++;
        }
      }
      setActiveCardsCount(activeCards);
      
      // 5. Recuperation des 5 dernières transactions
      const transactionsCopy = [...currentUser.wallet.transactions];
      // Tri manuel (sans sort() pour rester simple)
      for (let i = 0; i < transactionsCopy.length - 1; i++) {
        for (let j = i + 1; j < transactionsCopy.length; j++) {
          const date1 = new Date(transactionsCopy[i].date.split('-').reverse().join('-'));
          const date2 = new Date(transactionsCopy[j].date.split('-').reverse().join('-'));
          if (date2 > date1) {
            const temp = transactionsCopy[i];
            transactionsCopy[i] = transactionsCopy[j];
            transactionsCopy[j] = temp;
          }
        }
      }
      const recent = [];
      for (let i = 0; i < Math.min(5, transactionsCopy.length); i++) {
        recent.push(transactionsCopy[i]);
      }
      setRecentTransactions(recent);
    }
  }, [currentUser]); // Se declenche quand currentUser change

  // useEffect pour synchroniser currentUser avec userData (props)
  useEffect(() => {
    if (userData && userData !== currentUser) {
      setCurrentUser(userData);
    }
  }, [userData]);

  // Gestionnaire quand un transfert est complete
  const handleTransferComplete = (transaction, cardNumber, totalAmount, selectedBeneficiary, fees, amount) => {
    console.log("Debut du traitement du transfert");
    
    // 1. Ajouter la transaction à l'historique
    const updatedTransactions = [transaction, ...currentUser.wallet.transactions];
    
    // 2. Mettre à jour le solde de la carte
    const updatedCards = [];
    for (let i = 0; i < currentUser.wallet.cards.length; i++) {
      const card = currentUser.wallet.cards[i];
      if (card.numcards === cardNumber) {
        updatedCards.push({ ...card, balance: card.balance - totalAmount });
      } else {
        updatedCards.push(card);
      }
    }
    
    // 3. Creer l'utilisateur mis à jour
    const updatedUser = {
      ...currentUser,
      wallet: {
        ...currentUser.wallet,
        cards: updatedCards,
        transactions: updatedTransactions
      }
    };
    
    // 4. Mettre à jour les states
    setCurrentUser(updatedUser);
    onUpdateUser(updatedUser);
    
    // 5. Fermer le modal
    setShowModal(false);
    
    // 6. Afficher le message de succès
    alert(`Transfert de ${formatNumber(amount)} MAD vers ${selectedBeneficiary.name} effectue avec succès!${fees > 0 ? ' (Frais: ' + formatNumber(fees) + ' MAD)' : ''}`);
  };

  if (!currentUser) {
    return <div>Chargement...</div>;
  }

  return (
    <>
      <Header />
      <main className="dashboard-main">
        <div className="dashboard-container">
          
          {/* Sidebar Navigation */}
          <aside className="dashboard-sidebar">
            <nav className="sidebar-nav">
              <ul>
                <li className={activeSection === 'overview' ? 'active' : ''}>
                  <a href="#overview" onClick={(e) => {
                    e.preventDefault();
                    setActiveSection('overview');
                  }}>
                    <i className="fas fa-home"></i>
                    <span>Vue d'ensemble</span>
                  </a>
                </li>
                <li className={activeSection === 'cards' ? 'active' : ''}>
                  <a href="#cards" onClick={(e) => {
                    e.preventDefault();
                    setActiveSection('cards');
                  }}>
                    <i className="fas fa-credit-card"></i>
                    <span>Mes cartes</span>
                  </a>
                </li>
                <li className="separator"></li>
                <li>
                  <a href="#support">
                    <i className="fas fa-headset"></i>
                    <span>Aide & Support</span>
                  </a>
                </li>
              </ul>
            </nav>
          </aside>

          {/* Main Content */}
          <div className="dashboard-content">
            
            {/* Section Vue d'ensemble */}
            {activeSection === 'overview' && (
              <section className="dashboard-section active">
                <div className="section-header">
                  <h2>Bonjour, <span>{currentUser.name}</span> !</h2>
                  <p className="date-display">{currentDate}</p>
                </div>

                {/* Cartes de resume */}
                <div className="summary-cards">
                  <div className="summary-card">
                    <div className="card-icon blue">
                      <i className="fas fa-wallet"></i>
                    </div>
                    <div className="card-details">
                      <span className="card-label">Solde disponible</span>
                      <span className="card-value">{formatNumber(totalBalance)} MAD</span>
                    </div>
                  </div>

                  <div className="summary-card">
                    <div className="card-icon green">
                      <i className="fas fa-arrow-up"></i>
                    </div>
                    <div className="card-details">
                      <span className="card-label">Revenus</span>
                      <span className="card-value">{formatNumber(monthlyIncome)} MAD</span>
                    </div>
                  </div>

                  <div className="summary-card">
                    <div className="card-icon red">
                      <i className="fas fa-arrow-down"></i>
                    </div>
                    <div className="card-details">
                      <span className="card-label">Depenses</span>
                      <span className="card-value">{formatNumber(monthlyExpenses)} MAD</span>
                    </div>
                  </div>

                  <div className="summary-card">
                    <div className="card-icon purple">
                      <i className="fas fa-credit-card"></i>
                    </div>
                    <div className="card-details">
                      <span className="card-label">Cartes actives</span>
                      <span className="card-value">{activeCardsCount}</span>
                    </div>
                  </div>
                </div>

                {/* Actions rapides */}
                <div className="quick-actions">
                  <h3>Actions rapides</h3>
                  <div className="action-buttons">
                    <button className="action-btn" onClick={() => setShowModal(true)}>
                      <i className="fas fa-paper-plane"></i>
                      <span>Transferer</span>
                    </button>
                    <button className="action-btn">
                      <i className="fas fa-plus-circle"></i>
                      <span>Recharger</span>
                    </button>
                  </div>
                </div>

                {/* Transactions recentes */}
                <div className="recent-transactions">
                  <div className="section-header">
                    <h3>Transactions recentes</h3>
                  </div>
                  <div className="transactions-list">
                    {recentTransactions.map((transaction, index) => (
                      <div key={transaction.id || index} className="transaction-item">
                        <div className={`transaction-icon ${transaction.type === 'debit' ? 'red' : 'green'}`}>
                          <i className={`fas fa-${transaction.type === 'debit' ? 'arrow-up' : 'arrow-down'}`}></i>
                        </div>
                        <div className="transaction-details">
                          <span className="transaction-desc">
                            {transaction.description || (transaction.type === 'debit' ? 'Transfert' : 'Reception')}
                          </span>
                          <span className="transaction-date">{transaction.date}</span>
                        </div>
                        <span className={`transaction-amount ${transaction.type === 'debit' ? 'red' : 'green'}`}>
                          {transaction.type === 'debit' ? '-' : '+'}{formatNumber(transaction.amount)} MAD
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            )}

            {/* Section Mes cartes */}
            {activeSection === 'cards' && (
              <section className="dashboard-section active">
                <div className="section-header">
                  <h2>Mes cartes</h2>
                  <button className="btn btn-secondary">
                    <i className="fas fa-plus"></i> Ajouter une carte
                  </button>
                </div>
                
                <div className="cards-grid">
                  {currentUser.wallet.cards.map((card, index) => {
                    let cardClass = "";
                    if (card.type.toLowerCase() === 'visa') cardClass = "visa";
                    else if (card.type.toLowerCase() === 'mastercard') cardClass = "mastercard";
                    else cardClass = "amex";
                    
                    return (
                      <div key={card.numcards || index} className="card-item">
                        <div className={`card-preview ${cardClass}`}>
                          <div className="card-chip"></div>
                          <div className="card-number">**** {card.numcards.slice(-4)}</div>
                          <div className="card-holder">{currentUser.name}</div>
                          <div className="card-expiry">Exp: {card.expiry}</div>
                          <div className="card-type">{card.type.toUpperCase()}</div>
                        </div>
                        <div className="card-actions">
                          <button className="card-action" title="Definir par defaut">
                            <i className="fas fa-star"></i>
                          </button>
                          <button className="card-action" title="Geler la carte">
                            <i className="fas fa-snowflake"></i>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}
          </div>
        </div>
      </main>

      {/* Modal de transfert */}
      {showModal && (
        <TransferModal
          currentUser={currentUser}
          database={database}
          onClose={() => setShowModal(false)}
          onTransferComplete={handleTransferComplete}
        />
      )}
      
      <Footer />
    </>
  );
};

export default Dashboard;