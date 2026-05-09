import { useState, useEffect } from 'react';
import ReminderList from './ReminderList';
import ExpenseForm from './ExpenseForm';
import { Plus, Bell } from 'lucide-react';
import useLocalStorage from '../../hooks/useLocalStorage';
import { differenceInDays, parseISO } from 'date-fns';

export default function ReminderSystem() {
    const [view, setView] = useState('list'); // 'list' or 'add'
    const [expenses] = useLocalStorage('reminders_data', []);

    // Notification Logic
    useEffect(() => {
        if (!('Notification' in window)) return;

        const checkReminders = () => {
            if (Notification.permission !== 'granted') return;

            expenses.forEach(item => {
                if (!item.expiryDate || item.status !== 'Active') return;

                const daysLeft = differenceInDays(parseISO(item.expiryDate), new Date());

                // Rules: 15, 7, 1 days
                const shouldNotify = [15, 7, 1].includes(daysLeft);

                if (shouldNotify) {
                    // Check if we already notified today? (Simplified: just notify on load)
                    new Notification(`Payment Reminder: ${item.name}`, {
                        body: `Due in ${daysLeft} days (${item.category})`,
                        icon: '/vite.svg', // generic icon
                        tag: item.id // avoid duplicate notifications
                    });
                }
            });
        };

        checkReminders();
    }, [expenses]);

    const requestPermission = () => {
        Notification.requestPermission().then(permission => {
            if (permission === 'granted') {
                alert('Notifications enabled! You will be reminded 15, 7, and 1 day before expiry.');
            }
        });
    };

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <h2 style={{ fontSize: '1.25rem' }}>Important Payments</h2>
                {view === 'list' && (
                    <div style={{ display: 'flex', gap: '8px' }}>
                        <button
                            onClick={requestPermission}
                            style={{
                                background: 'none',
                                border: 'none',
                                color: 'var(--primary)',
                                padding: '8px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                            }}
                            title="Enable Notifications"
                        >
                            <Bell size={24} />
                        </button>
                        <button
                            className="btn btn-primary"
                            style={{ width: 'auto', padding: '8px 16px' }}
                            onClick={() => setView('add')}
                        >
                            <Plus size={20} style={{ marginRight: '4px' }} />
                            Add New
                        </button>
                    </div>
                )}
                {view === 'add' && (
                    <button
                        style={{ background: 'none', border: 'none', color: 'var(--primary)', fontWeight: '500' }}
                        onClick={() => setView('list')}
                    >
                        Cancel
                    </button>
                )}
            </div>

            {view === 'list' ? (
                <ReminderList />
            ) : (
                <ExpenseForm onSave={() => setView('list')} />
            )}
        </div>
    );
}
