import { AlertTriangle } from 'lucide-react';

export default function WhoOwesSummary({ transactions }) {
    const ledger = {};
    transactions.forEach(t => {
        if (!ledger[t.account]) ledger[t.account] = 0;
        const amt = Number(t.amount);
        // Logic: Balance = Taken - Given
        if (t.type === 'GIVEN') ledger[t.account] -= amt;
        else ledger[t.account] += amt;
    });

    const balances = Object.keys(ledger)
        .map(name => ({ name, balance: ledger[name] }))
        .filter(item => item.balance !== 0)
        .sort((a, b) => Math.abs(b.balance) - Math.abs(a.balance))
        .slice(0, 3);

    if (balances.length === 0) return null;

    return (
        <div className="card" style={{ marginBottom: '16px', background: '#fff' }}>
            <h3 style={{ fontSize: '14px', marginBottom: '12px', display: 'flex', alignItems: 'center', color: 'var(--text-muted)' }}>
                <AlertTriangle size={16} style={{ marginRight: '6px' }} />
                Who Owes How Much (Summary)
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {balances.map(b => (
                    <div key={b.name} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '14px' }}>
                        <span style={{ fontWeight: '500' }}>
                            {/* 
                  Balance = Taken - Given. 
                  If Positive (Green): We Taken more. We have money of theirs. -> 'We need to give' 
                  If Negative (Red): We Given more. They have our money. -> 'Needs to give'
               */}
                            {b.balance > 0 ? (
                                <>We need to give <b>{b.name}</b></>
                            ) : (
                                <><b>{b.name}</b> needs to give</>
                            )}
                        </span>
                        <span style={{
                            fontWeight: 'bold',
                            color: b.balance > 0 ? 'var(--success)' : 'var(--danger)'
                        }}>
                            ₹{Math.abs(b.balance).toLocaleString()}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
}
