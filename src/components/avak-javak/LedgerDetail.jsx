import { useState, useMemo } from 'react';
import { format, parseISO, startOfMonth, endOfMonth, isBefore, isAfter, isSameMonth } from 'date-fns';
import { ChevronLeft, Edit2, Trash2, Filter } from 'lucide-react';

export default function LedgerDetail({ account, transactions, onBack, onEdit, onDelete }) {
    const [selectedMonth, setSelectedMonth] = useState(format(new Date(), 'yyyy-MM')); // Default current month YYYY-MM

    const accountTxns = useMemo(() => {
        return transactions
            .filter(t => t.account === account)
            .sort((a, b) => new Date(a.date) - new Date(b.date)); // Sort Date Ascending
    }, [transactions, account]);

    const { openingBalance, monthlyTxns, closingBalance } = useMemo(() => {
        let opening = 0;
        const currentMonthTxns = [];

        // Parse selected month
        const [year, month] = selectedMonth.split('-');
        const monthStart = new Date(Number(year), Number(month) - 1, 1);

        accountTxns.forEach(t => {
            const tDate = parseISO(t.date);
            const isBeforeMonth = isBefore(tDate, monthStart);
            const isInMonth = isSameMonth(tDate, monthStart);

            const amt = Number(t.amount);
            // LOGIC UPDATE: Balance = Previous + Taken - Given
            // GIVEN (Javak) = Subtract
            // TAKEN (Avak) = Add
            const impact = t.type === 'GIVEN' ? -amt : amt;

            if (isBeforeMonth) {
                opening += impact;
            } else if (isInMonth) {
                currentMonthTxns.push(t);
            }
        });

        let running = opening;
        const processedTxns = currentMonthTxns.map(t => {
            const amt = Number(t.amount);
            const impact = t.type === 'GIVEN' ? -amt : amt;
            running += impact;
            return { ...t, runningBalance: running };
        });

        return {
            openingBalance: opening,
            monthlyTxns: processedTxns,
            closingBalance: running
        };

    }, [accountTxns, selectedMonth]);

    const handleDelete = (id) => {
        if (window.confirm('Are you sure you want to delete this entry?')) {
            onDelete(id);
        }
    };

    const formatCurrency = (val) => {
        // If val is 0, show 0.
        // Logic: Red if Negative, Green if Positive.
        const color = val >= 0 ? 'var(--success)' : 'var(--danger)';
        return <span style={{ color, fontWeight: 'bold' }}>{val >= 0 ? '+' : ''}₹{val.toLocaleString()}</span>;
    };

    return (
        <div className="card">
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '16px', borderBottom: '1px solid #f1f5f9', paddingBottom: '12px' }}>
                <button onClick={onBack} style={{ background: 'none', border: 'none', marginRight: '8px', cursor: 'pointer' }}>
                    <ChevronLeft size={24} />
                </button>
                <h3 style={{ margin: 0, flex: 1 }}>{account} Diary</h3>

                {/* Month Selector */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Filter size={16} color="var(--text-muted)" />
                    <input
                        type="month"
                        value={selectedMonth}
                        onChange={(e) => setSelectedMonth(e.target.value)}
                        style={{ border: '1px solid #cbd5e1', borderRadius: '6px', padding: '4px' }}
                    />
                </div>
            </div>

            {/* Opening Balance */}
            <div style={{ padding: '12px', background: '#f8fafc', borderRadius: '8px', marginBottom: '12px', display: 'flex', justifyContent: 'space-between', fontWeight: '500' }}>
                <span>Opening Balance ({format(new Date(selectedMonth), 'MMM yyyy')})</span>
                {formatCurrency(openingBalance)}
            </div>

            {/* Transactions Table */}
            <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
                    <thead>
                        <tr style={{ color: 'var(--text-muted)', borderBottom: '2px solid #f1f5f9', textAlign: 'left' }}>
                            <th style={{ padding: '8px', minWidth: '80px' }}>Date</th>
                            <th style={{ padding: '8px' }}>Details</th>
                            <th style={{ padding: '8px', textAlign: 'right' }}>Amount</th>
                            <th style={{ padding: '8px', textAlign: 'right' }}>Balance</th>
                            <th style={{ padding: '8px', textAlign: 'center' }}>Act</th>
                        </tr>
                    </thead>
                    <tbody>
                        {monthlyTxns.length === 0 ? (
                            <tr>
                                <td colSpan="5" style={{ padding: '24px', textAlign: 'center', color: 'var(--text-muted)' }}>No diary entries in this month.</td>
                            </tr>
                        ) : (
                            monthlyTxns.map(t => (
                                <tr key={t.id} style={{ borderBottom: '1px solid #f8fafc' }}>
                                    <td style={{ padding: '12px 8px', verticalAlign: 'top' }}>
                                        <div style={{ fontWeight: '500' }}>{format(parseISO(t.date), 'dd MMM')}</div>
                                    </td>
                                    <td style={{ padding: '12px 8px', verticalAlign: 'top' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                            <span style={{
                                                fontSize: '10px',
                                                padding: '2px 6px',
                                                borderRadius: '4px',
                                                background: t.type === 'GIVEN' ? '#fef2f2' : '#ecfdf5',
                                                color: t.type === 'GIVEN' ? 'var(--danger)' : 'var(--success)',
                                                fontWeight: 'bold'
                                            }}>
                                                {t.type === 'GIVEN' ? 'GIVEN' : 'TAKEN'}
                                            </span>
                                        </div>
                                        <div style={{ margin: '4px 0' }}>{t.description || '-'}</div>
                                    </td>
                                    <td style={{ padding: '12px 8px', textAlign: 'right', verticalAlign: 'top', fontWeight: '600' }}>
                                        <div style={{ color: t.type === 'GIVEN' ? 'var(--danger)' : 'var(--success)' }}>
                                            {t.type === 'GIVEN' ? '-' : '+'}₹{t.amount}
                                        </div>
                                    </td>
                                    <td style={{ padding: '12px 8px', textAlign: 'right', verticalAlign: 'top' }}>
                                        {formatCurrency(t.runningBalance)}
                                    </td>
                                    <td style={{ padding: '12px 8px', textAlign: 'center', verticalAlign: 'top' }}>
                                        <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                                            <button
                                                onClick={() => onEdit(t)}
                                                style={{ border: 'none', background: 'none', color: 'var(--primary)', cursor: 'pointer', padding: '4px' }}
                                            >
                                                <Edit2 size={16} />
                                            </button>
                                            <button
                                                onClick={() => handleDelete(t.id)}
                                                style={{ border: 'none', background: 'none', color: 'var(--danger)', cursor: 'pointer', padding: '4px' }}
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}

                    </tbody>
                </table>
            </div>

            {/* Closing Balance */}
            <div style={{ padding: '12px', background: '#f1f5f9', borderRadius: '8px', marginTop: '12px', display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', borderTop: '2px solid #e2e8f0' }}>
                <span>Closing Balance</span>
                {formatCurrency(closingBalance)}
            </div>

        </div>
    );
}
