import { ChevronRight } from 'lucide-react';

export default function PersonLedger({ transactions, onPersonClick }) {
    // Aggregate data by person
    const ledger = {};

    transactions.forEach(t => {
        if (!ledger[t.account]) {
            ledger[t.account] = {
                given: 0, taken: 0,
                cashGiven: 0, cashTaken: 0,
                bankGiven: 0, bankTaken: 0
            };
        }

        const amt = Number(t.amount);

        // Total stats
        if (t.type === 'GIVEN') {
            ledger[t.account].given += amt;
        } else {
            ledger[t.account].taken += amt;
        }

        // Cash vs Bank breakdown
        if (t.method === 'CASH') {
            if (t.type === 'GIVEN') ledger[t.account].cashGiven += amt;
            else ledger[t.account].cashTaken += amt;
        } else { // BANK
            if (t.type === 'GIVEN') ledger[t.account].bankGiven += amt;
            else ledger[t.account].bankTaken += amt;
        }
    });

    const accounts = Object.keys(ledger).map(name => {
        const data = ledger[name];
        // Balance Logic: Taken - Given (Positive = To Receive/Net Taken, Green)
        const balance = data.taken - data.given;
        return { name, ...data, balance };
    });

    return (
        <div className="card">
            <h3 style={{ marginBottom: '16px' }}>Person-wise Diary</h3>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '8px' }}>Tap on a person to view details.</p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {accounts.length === 0 && <p style={{ color: 'var(--text-muted)' }}>No diary entries yet.</p>}

                {accounts.map(acc => (
                    <div
                        key={acc.name}
                        onClick={() => onPersonClick && onPersonClick(acc.name)}
                        style={{
                            padding: '12px',
                            border: '1px solid #f1f5f9',
                            borderRadius: '8px',
                            cursor: 'pointer',
                            backgroundColor: '#fff',
                            transition: 'background-color 0.2s'
                        }}
                        onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#f8fafc'}
                        onMouseOut={(e) => e.currentTarget.style.backgroundColor = '#fff'}
                    >
                        {/* Header: Name and Net Balance */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                            <div style={{ fontWeight: '600', fontSize: '16px' }}>{acc.name}</div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <div style={{
                                    fontWeight: 'bold',
                                    color: acc.balance >= 0 ? 'var(--success)' : 'var(--danger)',
                                    fontSize: '16px'
                                }}>
                                    {acc.balance > 0 ? '+' : ''}₹{acc.balance.toLocaleString()}
                                </div>
                                <ChevronRight size={18} color="var(--text-muted)" />
                            </div>
                        </div>

                        {/* Detailed Breakdown Row */}
                        <div style={{ display: 'flex', gap: '12px', fontSize: '12px', color: 'var(--text-muted)', background: '#f8fafc', padding: '8px', borderRadius: '6px' }}>
                            {/* CASH SECTION */}
                            <div style={{ flex: 1, borderRight: '1px solid #e2e8f0' }}>
                                <div style={{ fontWeight: '600', marginBottom: '2px', color: '#64748b' }}>CASH</div>
                                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                    <span style={{ color: 'var(--success)' }}>In: {acc.cashTaken}</span>
                                    <span style={{ color: 'var(--danger)', marginRight: '6px' }}>Out: {acc.cashGiven}</span>
                                </div>
                            </div>

                            {/* BANK SECTION */}
                            <div style={{ flex: 1 }}>
                                <div style={{ fontWeight: '600', marginBottom: '2px', color: '#64748b' }}>BANK</div>
                                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                    <span style={{ color: 'var(--success)' }}>In: {acc.bankTaken}</span>
                                    <span style={{ color: 'var(--danger)' }}>Out: {acc.bankGiven}</span>
                                </div>
                            </div>
                        </div>

                    </div>
                ))}
            </div>
        </div>
    );
}
