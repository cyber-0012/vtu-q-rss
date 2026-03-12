import React, { useEffect, useState, useRef } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { Link } from 'react-router-dom';
import { History, CheckCircle, XCircle } from 'lucide-react';

export default function Scanner() {
  const { user } = useAuth();
  const [scanResult, setScanResult] = useState(null);
  const [isScanning, setIsScanning] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  
  const scannerRef = useRef(null);

  useEffect(() => {
    let html5QrCode;

    const startScanner = async () => {
      try {
        html5QrCode = new Html5Qrcode("reader");
        const config = { fps: 10, qrbox: { width: 250, height: 250 }, aspectRatio: 1.0 };
        
        await html5QrCode.start(
          { facingMode: "environment" },
          config,
          onScanSuccess,
          onScanFailure
        );
      } catch (err) {
        console.error("Error starting scanner:", err);
        setError("Could not start camera. Please ensure camera permissions are granted.");
      }
    };

    if (isScanning) {
      startScanner();
    }

    return () => {
      if (html5QrCode && html5QrCode.isScanning) {
        html5QrCode.stop().then(() => {
          html5QrCode.clear();
        }).catch(err => {
          console.error("Error stopping scanner", err);
        });
      }
    };
  }, [isScanning]);

  const onScanSuccess = async (decodedText) => {
    // Stop scanning immediately upon success to prevent duplicate scans
    setIsScanning(false);
    setScanResult(decodedText);
    setError('');
    
    // Save to Supabase
    try {
      const { error: dbError } = await supabase
        .from('scans')
        .insert([
          { scanned_name: decodedText, scanned_by: user.id }
        ]);

      if (dbError) throw dbError;
      
      setSuccessMsg(`Successfully completely recorded: ${decodedText}`);
      
      // Auto resume scanner after 3 seconds
      setTimeout(() => {
        setScanResult(null);
        setSuccessMsg('');
        setIsScanning(true);
      }, 3000);

    } catch (err) {
      console.error("Error saving scan:", err);
      setError("Failed to save to database. Check connection.");
    }
  };

  const onScanFailure = (error) => {
    // We ignore scan failures as they happen continuously until a QR is found
  };

  const handleManualResume = () => {
    setScanResult(null);
    setSuccessMsg('');
    setError('');
    setIsScanning(true);
  };

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '1rem', maxWidth: '600px', margin: '0 auto', width: '100%' }}>
      
      <div style={{ width: '100%', display: 'flex', justifyContent: 'flex-end', marginBottom: '1rem' }}>
        <Link to="/dashboard" className="btn btn-outline" style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}>
          <History size={16} /> History
        </Link>
      </div>

      <div className="glass-panel" style={{ width: '100%', padding: '1.5rem', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <h2 style={{ marginBottom: '1.5rem' }}>Scan Registration QR</h2>
        
        {/* QR Scanner Container */}
        <div style={{ width: '100%', maxWidth: '350px', position: 'relative' }}>
          {isScanning && (
            <div id="reader" style={{ width: '100%' }}></div>
          )}

          {/* Success Overlay */}
          {!isScanning && scanResult && !error && (
            <div className="animate-fade-in" style={{ backgroundColor: 'rgba(16, 185, 129, 0.1)', border: '2px solid var(--success)', borderRadius: 'var(--radius-lg)', padding: '2rem', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <CheckCircle size={64} color="var(--success)" style={{ marginBottom: '1rem' }} />
              <h3 style={{ color: 'var(--success)' }}>Scan Successful!</h3>
              <p style={{ marginTop: '0.5rem', fontSize: '1.25rem', color: 'white', fontWeight: 'bold' }}>{scanResult}</p>
              <p style={{ marginTop: '1rem', fontSize: '0.875rem' }}>Saved to database.</p>
              
              <button onClick={handleManualResume} className="btn btn-primary w-full mt-4">
                Scan Next
              </button>
            </div>
          )}

          {/* Error Overlay */}
          {!isScanning && error && (
            <div className="animate-fade-in" style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', border: '2px solid var(--error)', borderRadius: 'var(--radius-lg)', padding: '2rem', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <XCircle size={64} color="var(--error)" style={{ marginBottom: '1rem' }} />
              <h3 style={{ color: 'var(--error)' }}>Scan Failed</h3>
              <p style={{ marginTop: '0.5rem', color: 'var(--text-secondary)' }}>{error}</p>
              
              <button onClick={handleManualResume} className="btn btn-primary w-full mt-4">
                Try Again
              </button>
            </div>
          )}
        </div>

        {isScanning && (
          <p style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '0.875rem' }}>
            Point your camera at a participant's QR code. Scanning will happen automatically.
          </p>
        )}
      </div>
    </div>
  );
}
