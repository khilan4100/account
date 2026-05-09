/**
 * @typedef {Object} Expense
 * @property {string} id - UUID
 * @property {string} name - Expense Name
 * @property {string} category - Category (Insurance, PPF, Other)
 * @property {string} person - Person Name (Optional)
 * @property {number} amount - Amount in Rupees
 * @property {string} startDate - ISO Date string (YYYY-MM-DD)
 * @property {string} expiryDate - ISO Date string (YYYY-MM-DD)
 * @property {string} frequency - Frequency (One-time, Monthly, Yearly)
 * @property {string} description - Optional note
 * @property {'Active' | 'Paid' | 'Expired'} status - Current status
 */

export const CATEGORIES = ['Insurance', 'PPF', 'Other'];
export const FREQUENCIES = ['One-time', 'Monthly', 'Yearly'];
export const PEOPLE = ['Self', 'Father', 'Mother', 'Brother', 'Sister', 'Spouse', 'Child'];

export const INITIAL_EXPENSE_STATE = {
    name: '',
    category: 'Insurance',
    person: 'Self',
    amount: '',
    startDate: new Date().toISOString().split('T')[0],
    expiryDate: '',
    frequency: 'Yearly',
    description: ''
};

// ==========================================
// AVAK - JAVAK SYSTEM CONSTANTS
// ==========================================

// FIXED ACCOUNT LIST
export const LEDGER_ACCOUNTS = [
    'UTSAV',
    'DHAVAL',
    'MIRAL',
    'PAPA',
    'MUMMY',
    'BHABHI',
    'BA',
    'UCHINA',
    'GHAR',
    'KHETI'
];

export const TRANSACTION_TYPES = {
    GIVEN: 'Given (Javak)',
    TAKEN: 'Taken (Avak)'
};

export const PAYMENT_METHODS = {
    CASH: 'Cash',
    BANK: 'Bank'
};

export const INITIAL_TRANSACTION_STATE = {
    date: new Date().toISOString().split('T')[0],
    type: 'GIVEN', // GIVEN or TAKEN
    account: 'UTSAV', // Default to first in list
    method: 'CASH', // CASH or BANK
    amount: '',
    description: ''
};
