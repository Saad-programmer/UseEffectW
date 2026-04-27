
// Formater un nombre avec 3 decimales
export function formatNumber(value) {
  return Number(value).toFixed(3);
}

// Verifier si une carte n'est pas expiree
export function isCardExpired(date) {
  // Diviser la date "14-08-27" en [jour, mois, annee]
  const parts = date.split("-");
  const jour = Number(parts[0]);
  const mois = Number(parts[1]);
  const annee = Number(parts[2]);
  
  // Creer la date d'expiration (2000 + annee car "27" = 2027)
  const expirationDate = new Date(2000 + annee, mois - 1, jour);
  
  // Date actuelle
  const currentDate = new Date();
  
  // La carte est active si la date d'expiration est après aujourd'hui
  return expirationDate > currentDate;
}