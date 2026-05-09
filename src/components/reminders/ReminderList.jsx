import { format, differenceInDays, parseISO } from 'date-fns';
import useLocalStorage from '../../hooks/useLocalStorage';
import { Shield, CreditCard, Banknote, AlertCircle, CheckCircle } from 'lucide-react';

export default function ReminderList() {
    const [expenses] = useLocalStorage('reminders_data', []);

    // AUTO SORTING CRITICAL LOGIC:
    // 1. Filter active items (or show all but styled differently)
    // 2. Sort by nearest expiry date

    const sortedExpenses = [...expenses].sort((a, b) => {
        // If no expiry, push to bottom
        if (!a.expiryDate) return 1;
        if (!b.expiryDate) return -1;

        // Sort by date ascending (nearest first)
        return new Date(a.expiryDate) - new Date(b.expiryDate);
    });

    const getDaysRemaining = (expiryDate) => {
        if (!expiryDate) return null;
        return differenceInDays(parseISO(expiryDate), new Date());
    };

    const getStatusColor = (days) => {
        if (days < 0) return 'var(--text-muted)'; // Expired
        if (days <= 7) return 'var(--danger)'; // Urgent
        if (days <= 30) return 'var(--warning)'; // Coming soon
        return 'var(--success)'; // Safe
    };

    const getIcon = (category) => {
        switch (category) {
            case 'Insurance': return <Shield size={20} />;
            case 'PPF': return <Banknote size={20} />;
            default: return <CreditCard size={20} />;
        }
    };

    if (expenses.length === 0) {
        return (
            <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-muted)' }}>
                <p>No Important Payments added yet.</p>
                <p style={{ fontSize: '0.9rem' }}>Tap "Add New" to track Insurance, PPF, etc.</p>
            </div>
        );
    }

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {sortedExpenses.map(item => {
                const daysLeft = getDaysRemaining(item.expiryDate);
                const isExpired = daysLeft < 0;
                const color = getStatusColor(daysLeft);

                return (
                    <div key={item.id} className="card" style={{ padding: '16px', display: 'flex', gap: '16px', alignItems: 'center', marginBottom: '0' }}>
                        {/* Category Icon */}
                        <div style={{
                            backgroundColor: isExpired ? '#f1f5f9' : '#eff6ff',
                            color: isExpired ? '#94a3b8' : 'var(--primary)',
                            padding: '12px',
                            borderRadius: '50%',
                            display: 'flex', alignItems: 'center', justifyContent: 'center'
                        }}>
                            {getIcon(item.category)}
                        </div>

                        {/* Details */}
                        <div style={{ flex: 1 }}>
                            <h4 style={{ margin: '0 0 4px 0', fontSize: '16px' }}>{item.name}</h4>
                            <p style={{ margin: 0, fontSize: '13px', color: 'var(--text-muted)' }}>
                                {item.category} • ₹{item.amount}
                            </p>

                            {/* Expiry Badge */}
                            <div style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                marginTop: '8px',
                                fontSize: '13px',
                                fontWeight: '600',
                                color: color
                            }}>
                                {isExpired ? (
                                    <>
                                        <AlertCircle size={14} style={{ marginRight: '4px' }} />
                                        Expired on {format(parseISO(item.expiryDate), 'dd MMM yyyy')}
                                    </>
                                ) : (
                                    <>
                                        {daysLeft <= 7 && <AlertCircle size={14} style={{ marginRight: '4px' }} />}
                                        {daysLeft === 0 ? 'Due Today' : `Due in ${daysLeft} days`}
                                        <span style={{ fontWeight: 'normal', color: 'var(--text-muted)', marginLeft: '6px' }}>
                                            ({format(parseISO(item.expiryDate), 'dd MMM')})
                                        </span>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
