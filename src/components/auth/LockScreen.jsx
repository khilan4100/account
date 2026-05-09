import { useEffect } from 'react';

export default function LockScreen({ onUnlock }) {
  useEffect(() => {
    if (typeof onUnlock === 'function') {
      onUnlock();
    }
  }, [onUnlock]);

  return (
    <div style={{ padding: '24px', textAlign: 'center', marginTop: '40px' }}>
      <h2>Starting Family Finance</h2>
      <p style={{ color: '#64748b', marginTop: '16px' }}>
        No password is required for testing. You will be redirected shortly.
      </p>
    </div>
  );
}
