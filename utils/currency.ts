import { Currency } from '../types';

export const RATES: Record<Currency, number> = {
  EUR: 1,
  USD: 1.10, // 1 EUR = 1.10 USD
  XAF: 655.957, // 1 EUR = 655.957 FCFA (Parité fixe)
  XOF: 655.957 // 1 EUR = 655.957 FCFA (Parité fixe)
};

export const formatPrice = (amountInEur: number, currency: Currency): string => {
  const converted = amountInEur * RATES[currency];

  switch (currency) {
    case 'XAF':
    case 'XOF':
      // Arrondi au franc près pour le FCFA, format "10 000 FCFA"
      return new Intl.NumberFormat('fr-FR', {
        style: 'decimal',
        maximumFractionDigits: 0
      }).format(converted) + ' FCFA';
    
    case 'USD':
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD'
      }).format(converted);
    
    default: // EUR
      return new Intl.NumberFormat('fr-FR', {
        style: 'currency',
        currency: 'EUR'
      }).format(converted);
  }
};

export const convertPrice = (amountInEur: number, currency: Currency): number => {
  return amountInEur * RATES[currency];
};