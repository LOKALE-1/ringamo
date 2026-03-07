"use client";

import { useState, useEffect, useRef } from 'react';
import { Device } from '@twilio/voice-sdk';

export default function Home() {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [status, setStatus] = useState('Initializing...');
  const [device, setDevice] = useState<any>(null);
  const [call, setCall] = useState<any>(null);

  useEffect(() => {
    // Fetch token when the page loads
    const setupDevice = async () => {
      try {
        const res = await fetch('/api/token', { method: 'POST' });
        const { token } = await res.json();
        
        const newDevice = new Device(token, {
          logLevel: 1,
          edge: 'ashburn',
        });

        newDevice.register();

        newDevice.on('registered', () => {
          setStatus('Ready to call');
        });

        newDevice.on('error', (error: any) => {
          console.error("Twilio Device Error:", error);
          setStatus(`Error: ${error.message}`);
        });

        setDevice(newDevice);
      } catch (err: any) {
        setStatus(`Setup Error: ${err.message}`);
      }
    };

    setupDevice();

    return () => {
      if (device) {
        device.destroy();
      }
    };
  }, []);

  const handleCall = async () => {
    if (!device) return;

    try {
      setStatus('Calling...');
      const params = { To: phoneNumber };
      const outCall = await device.connect({ params });
      
      outCall.on('accept', () => setStatus('Call Active'));
      outCall.on('disconnect', () => setStatus('Ready to call'));
      outCall.on('cancel', () => setStatus('Ready to call'));
      outCall.on('reject', () => setStatus('Call Rejected'));
      
      setCall(outCall);
    } catch (err: any) {
      console.error(err);
      setStatus(`Call failed: ${err.message}`);
    }
  };

  const handleHangup = () => {
    if (call) {
      call.disconnect();
      setCall(null);
    } else if (device) {
      device.disconnectAll();
    }
    setStatus('Ready to call');
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 font-sans p-4">
      <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-sm text-center">
        <h1 className="text-2xl font-bold mb-2">RingaMo Web Dialer</h1>
        <p className="text-sm text-gray-500 mb-6 uppercase tracking-widest">{status}</p>
        
        <input 
          type="tel"
          placeholder="+27123456789" 
          value={phoneNumber}
          onChange={(e) => setPhoneNumber(e.target.value)}
          className="w-full text-center text-2xl p-4 border rounded-xl mb-6 focus:outline-none focus:ring-2 focus:ring-green-400"
        />

        <div className="flex justify-center gap-4">
          <button 
            onClick={handleCall}
            disabled={!phoneNumber || status !== 'Ready to call'}
            className="w-16 h-16 rounded-full bg-green-500 text-white flex items-center justify-center shadow-lg hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
            </svg>
          </button>
          
          <button 
            onClick={handleHangup}
            disabled={status === 'Ready to call' || status === 'Initializing...'}
            className="w-16 h-16 rounded-full bg-red-500 text-white flex items-center justify-center shadow-lg hover:bg-red-600 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 8l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2M5 3a2 2 0 00-2 2v1c0 8.284 6.716 15 15 15h1a2 2 0 002-2v-3.28a1 1 0 00-.684-.948l-4.493-1.498a1 1 0 00-1.21.502l-1.13 2.257a11.042 11.042 0 01-5.516-5.516l2.257-1.13a1 1 0 00.502-1.21L9.22 3.683A1 1 0 008.273 3H5z" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
