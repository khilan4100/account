import { useState, useMemo } from 'react';
import useLocalStorage from '../../hooks/useLocalStorage';
import TransactionForm from './TransactionForm';
import PersonLedger from './PersonLedger';
import LedgerDetail from './LedgerDetail';
import WhoOwesSummary from './WhoOwesSummary';
import { Plus, Download, FileSpreadsheet, Bell } from 'lucide-react';
import { format, isSameDay, parseISO } from 'date-fns';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

export default function AvakJavakSystem() {
    const [view, setView] = useState('dashboard'); // 'dashboard', 'add', 'detail'
    const [selectedPerson, setSelectedPerson] = useState(null);
    const [editingTxn, setEditingTxn] = useState(null);

    const [transactions, setTransactions] = useLocalStorage('avak_javak_transactions', []);

    // DAILY REMINDER LOGIC
    const showDailyReminder = useMemo(() => {
        const today = new Date();
        const hasEntryToday = transactions.some(t => isSameDay(parseISO(t.date), today));
        return !hasEntryToday;
    }, [transactions]);

    // Handlers
    const addTransaction = (newTxn) => {
        setTransactions(prev => [...prev, newTxn]);
        setView('dashboard');
    };

    const updateTransaction = (updatedTxn) => {
        setTransactions(prev => prev.map(t => t.id === updatedTxn.id ? updatedTxn : t));
        setView('detail');
    };

    const deleteTransaction = (id) => {
        setTransactions(prev => prev.filter(t => t.id !== id));
    };

    const handlePersonClick = (personName) => {
        setSelectedPerson(personName);
        setView('detail');
    };

    const calculateTotals = (txns) => {
        let cashIn = 0, cashOut = 0;
        let bankIn = 0, bankOut = 0;
        let totalGiven = 0, totalTaken = 0;

        txns.forEach(t => {
            const amt = Number(t.amount);
            if (t.type === 'GIVEN') {
                totalGiven += amt;
                if (t.method === 'CASH') cashOut += amt;
                if (t.method === 'BANK') bankOut += amt;
            } else {
                totalTaken += amt;
                if (t.method === 'CASH') cashIn += amt;
                if (t.method === 'BANK') bankIn += amt;
            }
        });

        return {
            totalGiven, totalTaken,
            cashBal: cashIn - cashOut,
            bankBal: bankIn - bankOut,
            cashIn, cashOut, bankIn, bankOut
        };
    };

    const totals = calculateTotals(transactions);

    const exportExcel = () => {
        const wb = XLSX.utils.book_new();

        // Filter out technical fields (id, createdAt, runningBalance)
        const cleanData = transactions.map(({ id, createdAt, runningBalance, ...rest }) => rest);

        const ws1 = XLSX.utils.json_to_sheet(cleanData);
        XLSX.utils.book_append_sheet(wb, ws1, "Transactions");
        XLSX.writeFile(wb, `Family_Ledger_${format(new Date(), 'MMM_yyyy')}.xlsx`);
    };

    const exportPDF = () => {
        const doc = new jsPDF();
        doc.text(`Family Ledger - ${format(new Date(), 'MMMM yyyy')}`, 14, 20);

        doc.setFontSize(12);
        doc.text(`Total Given: ${totals.totalGiven}`, 14, 30);
        doc.text(`Total Taken: ${totals.totalTaken}`, 14, 38);
        doc.text(`Cash Balance: ${totals.cashBal}`, 14, 46);

        const tableData = transactions.map(t => [t.date, t.type, t.account, t.method, t.amount, t.description]);
        doc.autoTable({
            head: [['Date', 'Type', 'Person', 'Method', 'Amount', 'Note']],
            body: tableData,
            startY: 55,
        });

        doc.save(`Family_Ledger_${format(new Date(), 'MMM_yyyy')}.pdf`);
    };

    const SummaryCard = ({ title, value, color, subText }) => (
        <div style={{ flex: 1, padding: '16px', background: 'white', borderRadius: '12px', boxShadow: 'var(--shadow)', borderLeft: `5px solid ${color}` }}>
            <div style={{ color: 'var(--text-muted)', fontSize: '13px', fontWeight: '600' }}>{title}</div>
            <div style={{ fontSize: '24px', fontWeight: 'bold', margin: '4px 0', color: color }}>₹{value}</div>
            {subText && <div style={{ fontSize: '11px', color: '#94a3b8' }}>{subText}</div>}
        </div>
    );

    // VIEW ROUTING
    if (view === 'add') {
        return (
            <div>
                <button className="btn" onClick={() => setView('dashboard')} style={{ marginBottom: '12px' }}>← Back to Dashboard</button>
                <TransactionForm
                    onAdd={addTransaction}
                    onCancel={() => setView('dashboard')}
                />
            </div>
        );
    }

    if (view === 'edit') {
        return (
            <div>
                <button className="btn" onClick={() => setView('detail')} style={{ marginBottom: '12px' }}>← Back</button>
                <TransactionForm
                    initialData={editingTxn}
                    isEditMode={true}
                    onAdd={(updatedTxn) => updateTransaction(updatedTxn)}
                />
            </div>
        );
    }

    if (view === 'detail') {
        return (
            <div>
                <button className="btn" onClick={() => setView('dashboard')} style={{ marginBottom: '12px' }}>← Back to Dashboard</button>
                <LedgerDetail
                    account={selectedPerson}
                    transactions={transactions}
                    onBack={() => setView('dashboard')}
                    onEdit={(txn) => {
                        setEditingTxn(txn);
                        setView('edit');
                    }}
                    onDelete={deleteTransaction}
                />
            </div>
        );
    }

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <h2 style={{ fontSize: '1.25rem' }}>Money Diary</h2>
                <div style={{ display: 'flex', gap: '8px' }}>
                    <button onClick={exportExcel} style={{ border: 'none', background: 'none', color: '#16a34a' }} title="Excel"><FileSpreadsheet /></button>
                    <button onClick={exportPDF} style={{ border: 'none', background: 'none', color: '#dc2626' }} title="PDF"><Download /></button>
                </div>
            </div>

            {/* DAILY REMINDER */}
            {showDailyReminder && (
                <div style={{
                    background: '#fff7ed',
                    border: '1px solid #fed7aa',
                    color: '#c2410c',
                    padding: '12px',
                    borderRadius: '8px',
                    marginBottom: '16px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    fontSize: '14px',
                    fontWeight: '500'
                }}>
                    <Bell size={18} />
                    Don't forget to write today's diary!
                </div>
            )}

            {/* Who Owes Summary */}
            <WhoOwesSummary transactions={transactions} />

            <div style={{ display: 'flex', gap: '12px', marginBottom: '16px' }}>
                <SummaryCard
                    title="Cash Balance"
                    value={totals.cashBal}
                    color="#f59e0b"
                    subText={`In: ${totals.cashIn} | Out: ${totals.cashOut}`}
                />
                <SummaryCard
                    title="Bank Balance"
                    value={totals.bankBal}
                    color="#3b82f6"
                    subText={`In: ${totals.bankIn} | Out: ${totals.bankOut}`}
                />
            </div>

            <div style={{ display: 'flex', gap: '12px', marginBottom: '24px' }}>
                <div style={{ flex: 1, padding: '12px', background: '#ecfdf5', borderRadius: '8px', color: '#15803d', textAlign: 'center' }}>
                    <div style={{ fontSize: '12px' }}>Total Taken (Avak)</div>
                    <div style={{ fontSize: '18px', fontWeight: 'bold' }}>₹{totals.totalTaken}</div>
                </div>
                <div style={{ flex: 1, padding: '12px', background: '#fef2f2', borderRadius: '8px', color: '#b91c1c', textAlign: 'center' }}>
                    <div style={{ fontSize: '12px' }}>Total Given (Javak)</div>
                    <div style={{ fontSize: '18px', fontWeight: 'bold' }}>₹{totals.totalGiven}</div>
                </div>
            </div>

            <button
                className="btn btn-primary"
                onClick={() => setView('add')}
                style={{ marginBottom: '24px', fontSize: '16px', padding: '16px' }}
            >
                <Plus size={24} style={{ marginRight: '8px' }} />
                Write New Entry
            </button>

            <PersonLedger transactions={transactions} onPersonClick={handlePersonClick} />

        </div>
    );
}
