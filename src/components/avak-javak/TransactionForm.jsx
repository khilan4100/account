import { useState, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { LEDGER_ACCOUNTS, INITIAL_TRANSACTION_STATE } from '../../data/types';
import { Save, ArrowUpCircle, ArrowDownCircle, CheckCircle, Lock } from 'lucide-react';
import { startOfMonth, isBefore, parseISO } from 'date-fns';

export default function TransactionForm({ onAdd, onCancel, initialData, isEditMode }) {
    const [formData, setFormData] = useState(INITIAL_TRANSACTION_STATE);
    const [showToast, setShowToast] = useState(false);
    const [isLocked, setIsLocked] = useState(false);

    useEffect(() => {
        if (initialData) {
            setFormData(initialData);
            // SAFETY LOCK: Check if entry is from a previous month
            const entryDate = parseISO(initialData.date);
            const currentMonthStart = startOfMonth(new Date());

            // If entry is BEFORE current month -> LOCK IT
            if (isBefore(entryDate, currentMonthStart)) {
                setIsLocked(true);
            } else {
                setIsLocked(false);
            }
        }
    }, [initialData]);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (isLocked) return;

        if (!formData.amount || !formData.account) {
            alert('Please enter Amount and Account!');
            return;
        }

        const transactionToSave = {
            ...formData,
            id: isEditMode ? formData.id : uuidv4(),
            createdAt: isEditMode ? formData.createdAt : new Date().toISOString()
        };

        onAdd(transactionToSave);

        if (!isEditMode) {
            setFormData({
                ...INITIAL_TRANSACTION_STATE,
                date: formData.date
            });

            setShowToast(true);
            setTimeout(() => setShowToast(false), 3000);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const toggleType = (type) => {
        if (isLocked) return;
        setFormData(prev => ({ ...prev, type }));
    };

    const toggleMethod = (method) => {
        if (isLocked) return;
        setFormData(prev => ({ ...prev, method }));
    };

    // Styles
    const labelStyle = { display: 'block', marginTop: '16px', fontWeight: '500', color: 'var(--text-muted)' };
    const inputStyle = (disabled) => ({
        width: '100%', padding: '14px', borderRadius: '12px',
        border: '1px solid #cbd5e1', marginTop: '8px', fontSize: '16px',
        backgroundColor: disabled ? '#f1f5f9' : 'white',
        color: disabled ? '#94a3b8' : 'inherit'
    });

    const selectBtnStyle = (isSelected, color, disabled) => ({
        flex: 1,
        padding: '16px',
        borderRadius: '12px',
        border: isSelected ? 'none' : '1px solid #e2e8f0',
        backgroundColor: disabled ? '#e2e8f0' : (isSelected ? color : '#f8fafc'),
        color: disabled ? '#94a3b8' : (isSelected ? 'white' : 'var(--text-muted)'),
        fontWeight: '600',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '4px',
        transition: 'all 0.2s',
        boxShadow: (isSelected && !disabled) ? '0 4px 6px -1px rgba(0,0,0,0.1)' : 'none',
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.7 : 1
    });

    return (
        <div className="card" style={{ position: 'relative' }}>

            {showToast && (
                <div style={{
                    position: 'absolute', top: '-50px', left: '0', right: '0',
                    background: 'var(--success)', color: 'white', padding: '12px',
                    borderRadius: '8px', textAlign: 'center', fontWeight: 'bold',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', zIndex: 10
                }}>
                    <CheckCircle size={20} /> Entry Added!
                </div>
            )}

            {isLocked && (
                <div style={{
                    background: '#f1f5f9', border: '1px solid #cbd5e1', color: '#64748b',
                    padding: '12px', borderRadius: '8px', marginBottom: '16px',
                    display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '500'
                }}>
                    <Lock size={16} />
                    This entry is verified (Past Month) and cannot be edited.
                </div>
            )}

            <h3 style={{ marginBottom: '20px', textAlign: 'center' }}>
                {isEditMode ? 'Edit Entry' : 'New Diary Entry'}
            </h3>

            <form onSubmit={handleSubmit}>
                <div style={{ display: 'flex', gap: '12px', marginBottom: '20px' }}>
                    <button
                        type="button"
                        onClick={() => toggleType('GIVEN')}
                        disabled={isLocked}
                        style={selectBtnStyle(formData.type === 'GIVEN', 'var(--danger)', isLocked)}
                    >
                        <ArrowUpCircle size={28} />
                        <span>GIVEN</span>
                        <span style={{ fontSize: '11px', opacity: 0.8 }}>Money OUT</span>
                    </button>
                    <button
                        type="button"
                        onClick={() => toggleType('TAKEN')}
                        disabled={isLocked}
                        style={selectBtnStyle(formData.type === 'TAKEN', 'var(--success)', isLocked)}
                    >
                        <ArrowDownCircle size={28} />
                        <span>TAKEN</span>
                        <span style={{ fontSize: '11px', opacity: 0.8 }}>Money IN</span>
                    </button>
                </div>

                <label style={labelStyle}>Date</label>
                <input
                    type="date" name="date"
                    value={formData.date} onChange={handleChange}
                    style={inputStyle(isLocked)}
                    disabled={isLocked}
                    required
                />

                <label style={labelStyle}>Who? (Account/Person)</label>
                <select
                    name="account"
                    value={formData.account}
                    onChange={handleChange}
                    style={inputStyle(isEditMode || isLocked)}
                    disabled={isEditMode || isLocked}
                >
                    {LEDGER_ACCOUNTS.map(acc => <option key={acc} value={acc}>{acc}</option>)}
                </select>
                {isEditMode && !isLocked && <div style={{ fontSize: '12px', color: 'var(--danger)', marginTop: '4px' }}>Person cannot be changed in edit mode.</div>}

                <label style={labelStyle}>Money Source</label>
                <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
                    <button
                        type="button"
                        onClick={() => toggleMethod('CASH')}
                        disabled={isLocked}
                        style={selectBtnStyle(formData.method === 'CASH', 'var(--primary)', isLocked)}
                    >
                        Cash
                    </button>
                    <button
                        type="button"
                        onClick={() => toggleMethod('BANK')}
                        disabled={isLocked}
                        style={selectBtnStyle(formData.method === 'BANK', 'var(--primary-dark)', isLocked)}
                    >
                        Bank
                    </button>
                </div>

                <label style={labelStyle}>Amount (₹)</label>
                <input
                    type="number"
                    name="amount"
                    placeholder="0"
                    value={formData.amount}
                    onChange={handleChange}
                    style={{ ...inputStyle(isLocked), fontSize: '24px', fontWeight: 'bold' }}
                    disabled={isLocked}
                    required
                />

                <label style={labelStyle}>Reason / Note</label>
                <textarea
                    name="description"
                    rows="2"
                    placeholder="e.g. Vegetables, Loan return..."
                    value={formData.description}
                    onChange={handleChange}
                    style={inputStyle(isLocked)}
                    disabled={isLocked}
                />

                {!isLocked && (
                    <div style={{ marginTop: '30px', display: 'flex', gap: '12px' }}>
                        <button
                            type="submit"
                            className="btn btn-primary"
                            style={{ width: '100%', fontSize: '18px', padding: '16px' }}
                        >
                            <Save size={20} style={{ marginRight: '8px' }} />
                            {isEditMode ? 'Update Entry' : 'Save To Diary'}
                        </button>
                    </div>
                )}

            </form>

            {onCancel && (
                <button
                    onClick={onCancel}
                    style={{
                        width: '100%',
                        marginTop: '12px',
                        padding: '14px',
                        background: 'none',
                        border: '1px solid #cbd5e1',
                        borderRadius: '12px',
                        color: 'var(--text-muted)',
                        fontWeight: '600'
                    }}
                >
                    Cancel / Back
                </button>
            )}
        </div>
    );
}
