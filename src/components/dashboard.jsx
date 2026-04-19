// components/Dashboard.jsx
import React, { useState } from 'react';
import TransferModal from './TransferModal.jsx';
import { formatNumber, isCardExpired } from '../utils/helpers.js';

const Dashboard = ({ userData, database, onUpdateUser }) => {
  // États principaux
  const [currentUser, setCurrentUser] = useState(userData);
  const [showModal, setShowModal] = useState(false);
  const [activeSection, setActiveSection] = useState('overview');
  
  // États pour les calculs (mis à jour manuellement)
  const [totalBalance, setTotalBalance] = useState(0);
  const [monthlyIncome, setMonthlyIncome] = useState(0);
  const [monthlyExpenses, setMonthlyExpenses] = useState(0);
  const [activeCardsCount, setActiveCardsCount] = useState(0);
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [currentDate, setCurrentDate] = useState('');

  // Fonction pour recalculer toutes les statistiques
  const recalculateStats = (user) => {
    const userToUse = user || currentUser;
    
    // Calcul du solde total
    let balance = 0;
    for (let i = 0; i < userToUse.wallet.cards.length; i++) {
      balance += userToUse.wallet.cards[i].balance;
    }
    setTotalBalance(balance);
    
    // Calcul des revenus
    let income = 0;
    for (let i = 0; i < userToUse.wallet.transactions.length; i++) {
      if (userToUse.wallet.transactions[i].type === "credit") {
        income += userToUse.wallet.transactions[i].amount;
      }
    }
    setMonthlyIncome(income);
    
    // Calcul des dépenses
    let expenses = 0;
    for (let i = 0; i < userToUse.wallet.transactions.length; i++) {
      if (userToUse.wallet.transactions[i].type === "debit") {
        expenses += userToUse.wallet.transactions[i].amount;
      }
    }
    setMonthlyExpenses(expenses);
    
    // Calcul des cartes actives
    let activeCards = 0;
    for (let i = 0; i < userToUse.wallet.cards.length; i++) {
      if (isCardExpired(userToUse.wallet.cards[i].expiry)) {
        activeCards++;
      }
    }
    setActiveCardsCount(activeCards);
    
    // Transactions récentes (les 5 plus récentes)
    const sortedTransactions = [...userToUse.wallet.transactions];
    for (let i = 0; i < sortedTransactions.length - 1; i++) {
      for (let j = i + 1; j < sortedTransactions.length; j++) {
        if (new Date(sortedTransactions[j].date) > new Date(sortedTransactions[i].date)) {
          const temp = sortedTransactions[i];
          sortedTransactions[i] = sortedTransactions[j];
          sortedTransactions[j] = temp;
        }
      }
    }
    const recent = [];
    for (let i = 0; i < Math.min(5, sortedTransactions.length); i++) {
      recent.push(sortedTransactions[i]);
    }
    setRecentTransactions(recent);
  };

  // Initialisation des données
  if (totalBalance === 0 && currentUser.wallet.cards.length > 0) {
    // Formater la date
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    setCurrentDate(new Date().toLocaleDateString('fr-FR', options));
    recalculateStats(currentUser);
  }

  // Fonction pour mettre à jour après transfert
  const handleTransferComplete = (transaction, cardNumber, totalAmount, selectedBeneficiary, fees, amount) => {
    // Mettre à jour les transactions
    const updatedTransactions = [transaction, ...currentUser.wallet.transactions];
    
    // Mettre à jour le solde de la carte
    const updatedCards = [];
    for (let i = 0; i < currentUser.wallet.cards.length; i++) {
      const card = currentUser.wallet.cards[i];
      if (card.numcards === cardNumber) {
        updatedCards.push({ ...card, balance: card.balance - totalAmount });
      } else {
        updatedCards.push(card);
      }
    }
    
    // Créer l'utilisateur mis à jour
    const updatedUser = {
      ...currentUser,
      wallet: {
        ...currentUser.wallet,
        cards: updatedCards,
        transactions: updatedTransactions
      }
    };
    
    // Mettre à jour les états
    setCurrentUser(updatedUser);
    onUpdateUser(updatedUser);
    
    // Recalculer toutes les statistiques
    recalculateStats(updatedUser);
    
    // Afficher le message de succès
    alert(`Transfert de ${formatNumber(amount)} MAD vers ${selectedBeneficiary.name} effectué avec succès!${fees > 0 ? ' (Frais: ' + formatNumber(fees) + ' MAD)' : ''}`);
    
    // Fermer le modal
    setShowModal(false);
  };

  return (
    <>
      <Header />
      <main className="dashboard-main">
        <div className="dashboard-container">
          <Sidebar activeSection={activeSection} setActiveSection={setActiveSection} />
          
          <div className="dashboard-content">
            {activeSection === 'overview' && (
              <section id="overview" className="dashboard-section active">
                <div className="section-header">
                  <h2>Bonjour, <span id="greetingName">{currentUser.name}</span> !</h2>
                  <p className="date-display" id="currentDate">{currentDate}</p>
                </div>

                <div className="summary-cards">
                  <SummaryCard 
                    icon="wallet" 
                    color="blue" 
                    label="Solde disponible" 
                    value={`${formatNumber(totalBalance)} MAD`}
                  />
                  <SummaryCard 
                    icon="arrow-up" 
                    color="green" 
                    label="Revenus" 
                    value={`${formatNumber(monthlyIncome)} MAD`}
                  />
                  <SummaryCard 
                    icon="arrow-down" 
                    color="red" 
                    label="Dépenses" 
                    value={`${formatNumber(monthlyExpenses)} MAD`}
                  />
                  <SummaryCard 
                    icon="credit-card" 
                    color="purple" 
                    label="Cartes actives" 
                    value={activeCardsCount}
                  />
                </div>

                <div className="quick-actions">
                  <h3>Actions rapides</h3>
                  <div className="action-buttons">
                    <button className="action-btn" onClick={() => setShowModal(true)}>
                      <i className="fas fa-paper-plane"></i>
                      <span>Transférer</span>
                    </button>
                    <button className="action-btn">
                      <i className="fas fa-plus-circle"></i>
                      <span>Recharger</span>
                    </button>
                    <button className="action-btn">
                      <i className="fas fa-hand-holding-usd"></i>
                      <span>Demander</span>
                    </button>
                  </div>
                </div>

                <div className="recent-transactions">
                  <div className="section-header">
                    <h3>Transactions récentes</h3>
                  </div>
                  <div className="transactions-list">
                    {recentTransactions.length > 0 ? (
                      recentTransactions.map((transaction, index) => (
                        <TransactionItem key={transaction.id || index} transaction={transaction} />
                      ))
                    ) : (
                      <div className="no-transactions">Aucune transaction récente</div>
                    )}
                  </div>
                </div>
              </section>
            )}

            {activeSection === 'cards' && (
              <section id="cards" className="dashboard-section active">
                <div className="section-header">
                  <h2>Mes cartes</h2>
                  <button className="btn btn-secondary">
                    <i className="fas fa-plus"></i> Ajouter une carte
                  </button>
                </div>
                
                <div className="cards-grid">
                  {currentUser.wallet.cards.map((card, index) => (
                    <CardItem key={card.numcards || index} card={card} userName={currentUser.name} />
                  ))}
                </div>
              </section>
            )}
          </div>
        </div>
      </main>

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

// Composant Header
const Header = () => (
  <header>
    <nav className="navbar">
      <a href="/" className="logo">
        <img src="/assets/e-Wallet6.gif" alt="Logo E-Wallet" />
      </a>
      <ul className="nav-links"></ul>
    </nav>
  </header>
);

// Composant Sidebar
const Sidebar = ({ activeSection, setActiveSection }) => {
  const menuItems = [
    { id: 'overview', icon: 'home', label: 'Vue d\'ensemble' },
    { id: 'transactions', icon: 'exchange-alt', label: 'Transactions' },
    { id: 'cards', icon: 'credit-card', label: 'Mes cartes' },
    { id: 'transfers', icon: 'paper-plane', label: 'Transferts' },
  ];

  return (
    <aside className="dashboard-sidebar">
      <nav className="sidebar-nav">
        <ul>
          {menuItems.map((item) => (
            <li key={item.id} className={activeSection === item.id ? 'active' : ''}>
              <a href={`#${item.id}`} onClick={(e) => {
                e.preventDefault();
                setActiveSection(item.id);
              }}>
                <i className={`fas fa-${item.icon}`}></i>
                <span>{item.label}</span>
              </a>
            </li>
          ))}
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
  );
};

// Composant SummaryCard
const SummaryCard = ({ icon, color, label, value }) => (
  <div className="summary-card">
    <div className={`card-icon ${color}`}>
      <i className={`fas fa-${icon}`}></i>
    </div>
    <div className="card-details">
      <span className="card-label">{label}</span>
      <span className="card-value">{value}</span>
    </div>
  </div>
);

// Composant TransactionItem
const TransactionItem = ({ transaction }) => {
  const isDebit = transaction.type === 'debit';
  const icon = isDebit ? 'arrow-up' : 'arrow-down';
  const colorClass = isDebit ? 'red' : 'green';

  return (
    <div className="transaction-item">
      <div className={`transaction-icon ${colorClass}`}>
        <i className={`fas fa-${icon}`}></i>
      </div>
      <div className="transaction-details">
        <span className="transaction-desc">
          {transaction.description || (isDebit ? 'Transfert' : 'Réception')}
        </span>
        <span className="transaction-date">{transaction.date}</span>
      </div>
      <span className={`transaction-amount ${colorClass}`}>
        {isDebit ? '-' : '+'}{formatNumber(transaction.amount)} MAD
      </span>
    </div>
  );
};

// Composant CardItem
const CardItem = ({ card, userName }) => {
  const getCardClass = () => {
    if (card.type.toLowerCase() === 'visa') return 'visa';
    if (card.type.toLowerCase() === 'mastercard') return 'mastercard';
    return 'amex';
  };

  return (
    <div className="card-item">
      <div className={`card-preview ${getCardClass()}`}>
        <div className="card-chip"></div>
        <div className="card-number">**** {card.numcards.slice(-4)}</div>
        <div className="card-holder">{userName || 'Titulaire'}</div>
        <div className="card-expiry">Exp: {card.expiry}</div>
        <div className="card-type">{card.type.toUpperCase()}</div>
      </div>
      <div className="card-actions">
        <button className="card-action" title="Définir par défaut">
          <i className="fas fa-star"></i>
        </button>
        <button className="card-action" title="Geler la carte">
          <i className="fas fa-snowflake"></i>
        </button>
        <button className="card-action" title="Supprimer">
          <i className="fas fa-trash"></i>
        </button>
      </div>
    </div>
  );
};

// Composant Footer
const Footer = () => (
  <footer>
    <p>&copy; 2026 E-Wallet. Tous droits réservés.</p>
  </footer>
);

export default Dashboard;