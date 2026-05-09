import { useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { CATEGORIES, FREQUENCIES, PEOPLE, INITIAL_EXPENSE_STATE } from '../../data/types';
import useLocalStorage from '../../hooks/useLocalStorage';
import { Calendar, Save, X } from 'lucide-react';

export default function ExpenseForm({ onSave }) {
    // We'll read the existing list to append to it
    const [expenses, setExpenses] = useLocalStorage('reminders_data', []);

    const [formData, setFormData] = useState(INITIAL_EXPENSE_STATE);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!formData.name || !formData.amount || !formData.expiryDate) {
            alert('Please fill in Name, Amount, and Expiry Date!');
            return;
        }

        const newExpense = {
            ...formData,
            id: uuidv4(),
            status: 'Active',
            createdAt: new Date().toISOString()
        };

        setExpenses([...expenses, newExpense]);
        onSave(); // Navigate back to list
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    // Helper for input styles to keep it clean
    const inputStyle = {
        width: '100%',
        padding: '12px',
        borderRadius: '8px',
        border: '1px solid #cbd5e1',
        marginTop: '6px',
        boxSizing: 'border-box'
    };

    const labelStyle = {
        display: 'block',
        marginTop: '16px',
        fontWeight: '500',
        color: 'var(--text-main)'
    };

    return (
        <div className="card">
            <h3 style={{ marginBottom: '16px', borderBottom: '1px solid #f1f5f9', paddingBottom: '10px' }}>Add New Payment</h3>

            <form onSubmit={handleSubmit}>
                <label style={labelStyle}>What is this payment for?</label>
                <input
                    type="text"
                    name="name"
                    placeholder="e.g. Bike Insurance, LIC Policy"
                    value={formData.name}
                    onChange={handleChange}
                    style={inputStyle}
                    required
                />

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div>
                        <label style={labelStyle}>Category</label>
                        <select name="category" value={formData.category} onChange={handleChange} style={inputStyle}>
                            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                        </select>
                    </div>
                    <div>
                        <label style={labelStyle}>For Whom?</label>
                        <select name="person" value={formData.person} onChange={handleChange} style={inputStyle}>
                            {PEOPLE.map(p => <option key={p} value={p}>{p}</option>)}
                        </select>
                    </div>
                </div>

                <label style={labelStyle}>Amount (₹)</label>
                <input
                    type="number"
                    name="amount"
                    placeholder="₹ 0"
                    value={formData.amount}
                    onChange={handleChange}
                    style={{ ...inputStyle, fontSize: '18px', fontWeight: 'bold' }}
                    required
                />

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div>
                        <label style={labelStyle}>Start Date</label>
                        <input
                            type="date"
                            name="startDate"
                            value={formData.startDate}
                            onChange={handleChange}
                            style={inputStyle}
                        />
                    </div>
                    <div>
                        {/* CRITICAL FIELD */}
                        <label style={{ ...labelStyle, color: 'var(--danger)' }}>Expiry / Due Date</label>
                        <input
                            type="date"
                            name="expiryDate"
                            value={formData.expiryDate}
                            onChange={handleChange}
                            style={{ ...inputStyle, borderColor: 'var(--danger)' }}
                            required
                        />
                    </div>
                </div>

                <label style={labelStyle}>How often?</label>
                <select name="frequency" value={formData.frequency} onChange={handleChange} style={inputStyle}>
                    {FREQUENCIES.map(f => <option key={f} value={f}>{f}</option>)}
                </select>

                <label style={labelStyle}>Note (Optional)</label>
                <textarea
                    name="description"
                    rows="2"
                    value={formData.description}
                    onChange={handleChange}
                    style={inputStyle}
                />

                <div style={{ marginTop: '24px', display: 'flex', gap: '12px' }}>
                    <button
                        type="button"
                        onClick={onSave}
                        className="btn"
                        style={{ backgroundColor: '#f1f5f9', color: '#64748b', flex: 1 }}
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        className="btn btn-primary"
                        style={{ flex: 2 }}
                    >
                        <Save size={20} style={{ marginRight: '8px' }} />
                        Save Reminder
                    </button>
                </div>
            </form>
        </div>
    );
}
