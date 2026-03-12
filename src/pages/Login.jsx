import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { QrCode, Lock, ArrowRight } from 'lucide-react';

export default function Login() {
  const [pin, setPin] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!pin) {
      setError('Please enter your access PIN.');
      return;
    }

    setLoading(true);
    try {
      // Query the database to check if a user exists with this PIN
      const { data, error: dbError } = await supabase
        .from('members')
        .select('*')
        .eq('pin_code', pin)
        .single();

      if (dbError || !data) {
        throw new Error('Invalid PIN. Please try again.');
      }

      // Login successful!
      login(data);
      navigate('/scanner');
      
    } catch (err) {
      console.error("Login error:", err);
      setError('Invalid PIN code. Please try again or contact an administrator.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
      <div className="glass-panel animate-fade-in" style={{ width: '100%', maxWidth: '400px', padding: '2.5rem' }}>
        <div className="text-center mb-4">
          <div style={{ display: 'inline-flex', backgroundColor: 'rgba(79, 70, 229, 0.2)', padding: '1rem', borderRadius: '50%', marginBottom: '1rem' }}>
            <QrCode size={40} color="var(--primary)" />
          </div>
          <h1>Scanner Access</h1>
          <p>Enter your 4-digit PIN to access the QR scanner tool.</p>
        </div>

        <form onSubmit={handleLogin} style={{ marginTop: '2rem' }}>
          <div className="input-group">
            <label className="input-label" htmlFor="pin">Access PIN</label>
            <div style={{ position: 'relative' }}>
              <Lock size={20} color="var(--text-secondary)" style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)' }} />
              <input
                id="pin"
                type="password"
                maxLength="4"
                pattern="\d{4}"
                placeholder="0000"
                className="input-field w-full"
                style={{ paddingLeft: '3rem', letterSpacing: '8px', fontFamily: 'monospace', fontSize: '1.25rem' }}
                value={pin}
                onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
                autoFocus
              />
            </div>
          </div>

          {error && (
            <div style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', color: 'var(--error)', padding: '0.75rem', borderRadius: 'var(--radius-md)', fontSize: '0.875rem', marginBottom: '1.25rem', border: '1px solid rgba(239, 68, 68, 0.2)' }}>
              {error}
            </div>
          )}

          <button 
            type="submit" 
            className="btn btn-primary w-full"
            disabled={loading || pin.length !== 4}
            style={{ marginTop: '1rem' }}
          >
            {loading ? 'Verifying...' : 'Access Scanner'}
            {!loading && <ArrowRight size={18} />}
          </button>
        </form>
      </div>
    </div>
  );
}
