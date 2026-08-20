import React from 'react';
import { AlertCircle } from 'lucide-react';

const ErrorMessage = ({ message = 'Unable to load books. Please try again later.' }) => {
  return (
    <div className="alert alert-error" style={{ maxWidth: '600px', margin: '2rem auto', justifyContent: 'center' }}>
      <AlertCircle size={20} style={{ flexShrink: 0 }} />
      <div>
        <p style={{ fontWeight: 600 }}>Error</p>
        <p style={{ marginTop: '0.125rem' }}>{message}</p>
      </div>
    </div>
  );
};

export default ErrorMessage;
