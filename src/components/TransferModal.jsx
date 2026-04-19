// components/TransferModal.jsx
import React, { useState } from 'react';
import { formatNumber, isCardExpired } from '../utils/helpers.js';

const TransferModal = ({ currentUser, database, onClose, onTransferComplete }) => {
  // États du formulaire
  const [beneficiary, setBeneficiary] = useState('');
  const [sourceCard, setSourceCard] = useState('');
  const [amount, setAmount] = useState('');
  const [instantTransfer, setInstantTransfer] = useState(false);
  const [saveBeneficiary, setSaveBeneficiary] = useState(false);
  
  // États pour les listes déroulantes
  const [beneficiaries] = useState(() => {
    return database.users.filter(user => user.email !== currentUser.email);
  });
  
  const [userCards] = useState(() => {
    return currentUser.wallet.cards.filter(card => isCardExpired(card.expiry));
  });
  
  // États pour le résumé (calculés à chaque render via fonction)
  const getSummaryAmount = () => {
    const amountNum = parseFloat(amount) || 0;
    return `${formatNumber(amountNum)} MAD`;
  };
  
  const getSummaryFees = () => {
    const fees = instantTransfer ? 13.4 : 0;
    return `${formatNumber(fees)} MAD`;
  };
  
  const getSummaryTotal = () => {
    const amountNum = parseFloat(amount) || 0;
    const fees = instantTransfer ? 13.4 : 0;
    const total = amountNum + fees;
    return `${formatNumber(total)} MAD`;
  };

  // Gestionnaire de soumission
  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Validation des champs
    if (!beneficiary || !sourceCard || !amount) {
      alert('Veuillez remplir tous les champs obligatoires');
      return;
    }
    
    const amountNum = parseFloat(amount);
    const selectedCard = userCards.find(card => card.numcards === sourceCard);
    const selectedBeneficiary = beneficiaries.find(b => b.email === beneficiary);
    const fees = instantTransfer ? 13.4 : 0;
    const totalAmount = amountNum + fees;
    
    // Étape 1: Vérifier le montant
    if (amountNum <= 0) {
      alert('Le montant doit être superieur à 0');
      return;
    }
    
    // Étape 2: Vérifier le solde
    if (selectedCard.balance < totalAmount) {
      alert(`Solde insuffisant. Solde disponible: ${formatNumber(selectedCard.balance)} MAD, Montant requis: ${formatNumber(totalAmount)} MAD`);
      return;
    }
    
    // Étape 3: Vérifier l'existence du bénéficiaire
    if (!selectedBeneficiary) {
      alert('Bénéficiaire introuvable');
      return;
    }
    
    // Étape 4: Créer la transaction
    const newTransaction = {
      id: Date.now().toString(),
      type: "debit",
      amount: totalAmount,
      date: new Date().toLocaleDateString('fr-FR').replace(/\//g, '-'),
      from: sourceCard,
      to: selectedBeneficiary.name,
      description: `Transfert vers ${selectedBeneficiary.name}`
    };
    
    // Appeler le callback de complétion
    onTransferComplete(newTransaction, sourceCard, totalAmount, selectedBeneficiary, fees, amountNum);
  };

  return (
    <>
      <div id="modalOverlay" className="modal-overlay" onClick={onClose} style={{ display: 'block' }}></div>
      <div id="transferModal" className="modal" style={{ display: 'block' }}>
        <div className="modal-content">
          <div className="modal-header">
            <h3><i className="fas fa-paper-plane"></i> Effectuer un transfert</h3>
            <button className="modal-close" id="closeModalBtn" onClick={onClose}>&times;</button>
          </div>
          
          <div className="modal-body">
            <form id="transferForm" className="transfer-form" onSubmit={handleSubmit}>
              <div className="form-group">
                <label htmlFor="modalBeneficiary">
                  <i className="fas fa-user"></i> Bénéficiaire
                </label>
                <select 
                  id="modalBeneficiary" 
                  name="beneficiary" 
                  value={beneficiary}
                  onChange={(e) => setBeneficiary(e.target.value)}
                  required
                >
                  <option value="" disabled>Sélectionner un bénéficiaire</option>
                  {beneficiaries.map((b) => (
                    <option key={b.email} value={b.email}>{b.name}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="modalSourceCard">
                  <i className="fas fa-credit-card"></i> Depuis ma carte
                </label>
                <select 
                  id="modalSourceCard" 
                  name="sourceCard" 
                  value={sourceCard}
                  onChange={(e) => setSourceCard(e.target.value)}
                  required
                >
                  <option value="" disabled>Sélectionner une carte</option>
                  {userCards.map((card) => (
                    <option key={card.numcards} value={card.numcards}>
                      {card.type.toUpperCase()} - **** {card.numcards.slice(-4)} ({formatNumber(card.balance)} MAD)
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="modalAmount">
                  <i className="fas fa-euro-sign"></i> Montant
                </label>
                <div className="amount-input">
                  <input 
                    type="number" 
                    id="modalAmount" 
                    name="amount" 
                    min="1" 
                    step="0.01" 
                    placeholder="0.00" 
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    required
                  />
                  <span className="currency">MAD</span>
                </div>
              </div>

              <div className="form-options">
                <div className="checkbox-group">
                  <input 
                    type="checkbox" 
                    id="modalSaveBeneficiary" 
                    name="saveBeneficiary"
                    checked={saveBeneficiary}
                    onChange={(e) => setSaveBeneficiary(e.target.checked)}
                  />
                  <label htmlFor="modalSaveBeneficiary">Enregistrer ce bénéficiaire</label>
                </div>
                
                <div className="checkbox-group">
                  <input 
                    type="checkbox" 
                    id="modalInstantTransfer" 
                    name="instantTransfer"
                    checked={instantTransfer}
                    onChange={(e) => setInstantTransfer(e.target.checked)}
                  />
                  <label htmlFor="modalInstantTransfer">
                    Transfert instantané <span className="fee-badge">+13.4 MAD</span>
                  </label>
                </div>
              </div>

              <div className="transfer-summary" id="transferSummary">
                <h4>Récapitulatif</h4>
                <div className="summary-row">
                  <span>Montant :</span>
                  <span id="summaryAmount">{getSummaryAmount()}</span>
                </div>
                <div className="summary-row">
                  <span>Frais :</span>
                  <span id="summaryFees">{getSummaryFees()}</span>
                </div>
                <div className="summary-row total">
                  <span>Total à débiter :</span>
                  <span id="summaryTotal">{getSummaryTotal()}</span>
                </div>
              </div>

              <div className="form-actions">
                <button type="button" className="btn btn-secondary" id="cancelTransferBtn" onClick={onClose}>
                  Annuler
                </button>
                <button type="submit" className="btn btn-primary" id="submitTransferBtn">
                  <i className="fas fa-paper-plane"></i> Transférer
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </>
  );
};

export default TransferModal;