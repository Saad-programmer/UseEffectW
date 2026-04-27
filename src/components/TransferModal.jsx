// components/TransferModal.jsx
import React, { useState, useEffect } from 'react';
import { formatNumber, isCardExpired } from '../utils/helpers';

const TransferModal = ({ currentUser, database, onClose, onTransferComplete }) => {
  // États pour le formulaire
  const [beneficiary, setBeneficiary] = useState('');
  const [sourceCard, setSourceCard] = useState('');
  const [amount, setAmount] = useState('');
  const [instantTransfer, setInstantTransfer] = useState(false);
  
  // États pour les listes
  const [beneficiaries, setBeneficiaries] = useState([]);
  const [userCards, setUserCards] = useState([]);
  
  // États pour le résumé
  const [summaryAmount, setSummaryAmount] = useState('0.000 MAD');
  const [summaryFees, setSummaryFees] = useState('0.000 MAD');
  const [summaryTotal, setSummaryTotal] = useState('0.000 MAD');

  // useEffect pour charger les bénéficiaires
  useEffect(() => {
    console.log("Chargement des bénéficiaires");
    const otherUsers = [];
    for (let i = 0; i < database.users.length; i++) {
      if (database.users[i].email !== currentUser.email) {
        otherUsers.push(database.users[i]);
      }
    }
    setBeneficiaries(otherUsers);
  }, [database.users, currentUser.email]);

  // useEffect pour charger les cartes actives
  useEffect(() => {
    console.log("Chargement des cartes");
    const activeCards = [];
    for (let i = 0; i < currentUser.wallet.cards.length; i++) {
      if (isCardExpired(currentUser.wallet.cards[i].expiry)) {
        activeCards.push(currentUser.wallet.cards[i]);
      }
    }
    setUserCards(activeCards);
  }, [currentUser.wallet.cards]);

  // useEffect pour mettre à jour le résumé
  useEffect(() => {
    const amountNum = parseFloat(amount) || 0;
    const fees = instantTransfer ? 13.4 : 0;
    const total = amountNum + fees;
    
    setSummaryAmount(`${formatNumber(amountNum)} MAD`);
    setSummaryFees(`${formatNumber(fees)} MAD`);
    setSummaryTotal(`${formatNumber(total)} MAD`);
  }, [amount, instantTransfer]);

  // Empêcher la propagation du clic sur le modal
  const handleModalClick = (e) => {
    e.stopPropagation();
  };

  // Gestionnaire de soumission
  const handleSubmit = (e) => {
    e.preventDefault();
    
    console.log("Soumission du formulaire de transfert");
    
    if (!beneficiary || !sourceCard || !amount) {
      alert('Veuillez remplir tous les champs obligatoires');
      return;
    }
    
    const amountNum = parseFloat(amount);
    
    let selectedCard = null;
    for (let i = 0; i < userCards.length; i++) {
      if (userCards[i].numcards === sourceCard) {
        selectedCard = userCards[i];
        break;
      }
    }
    
    let selectedBeneficiary = null;
    for (let i = 0; i < beneficiaries.length; i++) {
      if (beneficiaries[i].email === beneficiary) {
        selectedBeneficiary = beneficiaries[i];
        break;
      }
    }
    
    const fees = instantTransfer ? 13.4 : 0;
    const totalAmount = amountNum + fees;
    
    if (amountNum <= 0) {
      alert('Le montant doit être supérieur à 0');
      return;
    }
    
    if (selectedCard.balance < totalAmount) {
      alert(`Solde insuffisant. Solde disponible: ${formatNumber(selectedCard.balance)} MAD`);
      return;
    }
    
    if (!selectedBeneficiary) {
      alert('Bénéficiaire introuvable');
      return;
    }
    
    const newTransaction = {
      id: Date.now().toString(),
      type: "debit",
      amount: totalAmount,
      date: new Date().toLocaleDateString('fr-FR').replace(/\//g, '-'),
      from: sourceCard,
      to: selectedBeneficiary.name,
      description: `Transfert vers ${selectedBeneficiary.name}`
    };
    
    onTransferComplete(newTransaction, sourceCard, totalAmount, selectedBeneficiary, fees, amountNum);
  };

  return (
    <div className="modal-overlay" onClick={onClose} style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.7)',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      zIndex: 1000
    }}>
      <div className="modal-content" onClick={handleModalClick} style={{
        backgroundColor: 'white',
        borderRadius: '10px',
        width: '500px',
        maxWidth: '90%',
        maxHeight: '90%',
        overflowY: 'auto',
        position: 'relative',
        boxShadow: '0 5px 15px rgba(0,0,0,0.3)'
      }}>
        
        <div className="modal-header" style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '15px 20px',
          borderBottom: '1px solid #eee',
          backgroundColor: '#f5f5f5',
          borderRadius: '10px 10px 0 0'
        }}>
          <h3 style={{ margin: 0 }}>
            <i className="fas fa-paper-plane"></i> Effectuer un transfert
          </h3>
          <button 
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              fontSize: '24px',
              cursor: 'pointer',
              color: '#999'
            }}
          >
            &times;
          </button>
        </div>
        
        <div className="modal-body" style={{ padding: '20px' }}>
          <form onSubmit={handleSubmit}>
            
            <div className="form-group" style={{ marginBottom: '15px' }}>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
                <i className="fas fa-user"></i> Bénéficiaire *
              </label>
              <select 
                value={beneficiary}
                onChange={(e) => setBeneficiary(e.target.value)}
                required
                style={{
                  width: '100%',
                  padding: '8px',
                  border: '1px solid #ddd',
                  borderRadius: '4px',
                  fontSize: '14px'
                }}
              >
                <option value="" disabled>Sélectionner un bénéficiaire</option>
                {beneficiaries.map((b) => (
                  <option key={b.email} value={b.email}>{b.name}</option>
                ))}
              </select>
            </div>

            <div className="form-group" style={{ marginBottom: '15px' }}>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
                <i className="fas fa-credit-card"></i> Depuis ma carte *
              </label>
              <select 
                value={sourceCard}
                onChange={(e) => setSourceCard(e.target.value)}
                required
                style={{
                  width: '100%',
                  padding: '8px',
                  border: '1px solid #ddd',
                  borderRadius: '4px',
                  fontSize: '14px'
                }}
              >
                <option value="" disabled>Sélectionner une carte</option>
                {userCards.map((card) => (
                  <option key={card.numcards} value={card.numcards}>
                    {card.type.toUpperCase()} - **** {card.numcards.slice(-4)} ({formatNumber(card.balance)} MAD)
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group" style={{ marginBottom: '15px' }}>
              <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
                <i className="fas fa-euro-sign"></i> Montant (MAD) *
              </label>
              <input 
                type="number" 
                min="1" 
                step="0.01" 
                placeholder="0.00" 
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
                style={{
                  width: '100%',
                  padding: '8px',
                  border: '1px solid #ddd',
                  borderRadius: '4px',
                  fontSize: '14px'
                }}
              />
            </div>

            <div className="form-options" style={{ marginBottom: '20px' }}>
              <div className="checkbox-group" style={{ display: 'flex', alignItems: 'center' }}>
                <input 
                  type="checkbox" 
                  id="instantTransfer"
                  checked={instantTransfer}
                  onChange={(e) => setInstantTransfer(e.target.checked)}
                  style={{ marginRight: '8px' }}
                />
                <label htmlFor="instantTransfer">
                  Transfert instantané <span style={{
                    backgroundColor: '#ff9800',
                    color: 'white',
                    padding: '2px 6px',
                    borderRadius: '3px',
                    fontSize: '11px',
                    marginLeft: '5px'
                  }}>+13.4 MAD</span>
                </label>
              </div>
            </div>

            <div className="transfer-summary" style={{
              backgroundColor: '#f8f9fa',
              padding: '15px',
              borderRadius: '8px',
              marginBottom: '20px'
            }}>
              <h4 style={{ margin: '0 0 10px 0' }}>Récapitulatif</h4>
              <div className="summary-row" style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginBottom: '8px'
              }}>
                <span>Montant :</span>
                <span style={{ fontWeight: 'bold' }}>{summaryAmount}</span>
              </div>
              <div className="summary-row" style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginBottom: '8px'
              }}>
                <span>Frais :</span>
                <span style={{ fontWeight: 'bold' }}>{summaryFees}</span>
              </div>
              <div className="summary-row total" style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginTop: '10px',
                paddingTop: '10px',
                borderTop: '1px solid #dee2e6',
                fontWeight: 'bold',
                fontSize: '16px'
              }}>
                <span>Total à débiter :</span>
                <span style={{ color: '#dc3545' }}>{summaryTotal}</span>
              </div>
            </div>

            <div className="form-actions" style={{
              display: 'flex',
              justifyContent: 'flex-end',
              gap: '10px'
            }}>
              <button 
                type="button" 
                className="btn btn-secondary" 
                onClick={onClose}
                style={{
                  padding: '10px 20px',
                  backgroundColor: '#6c757d',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer'
                }}
              >
                Annuler
              </button>
              <button 
                type="submit" 
                className="btn btn-primary"
                style={{
                  padding: '10px 20px',
                  backgroundColor: '#007bff',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer'
                }}
              >
                <i className="fas fa-paper-plane"></i> Transférer
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default TransferModal;