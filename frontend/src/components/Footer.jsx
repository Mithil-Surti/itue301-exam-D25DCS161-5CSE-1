import React from 'react';

const Footer = () => {
  const currentYear = new Date().getFullYear();
  return (
    <footer className="footer">
      <div className="container">
        <p>© {currentYear} Library Management System. All rights reserved.</p>
        <p style={{ fontSize: '0.75rem', marginTop: '0.25rem', color: 'var(--text-light)' }}>
          Practical Examination Demonstration Project • React & Express
        </p>
      </div>
    </footer>
  );
};

export default Footer;
