import React from 'react';

const Loading = ({ message = 'Loading books...' }) => {
  return (
    <div className="spinner-container">
      <div className="spinner" />
      <p style={{ fontSize: '0.9rem', fontWeight: 500 }}>{message}</p>
    </div>
  );
};

export default Loading;
