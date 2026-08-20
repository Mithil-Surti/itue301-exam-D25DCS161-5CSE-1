import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, RefreshCw, Layers, Database } from 'lucide-react';

const HomePage = () => {
  const [stats, setStats] = useState({ total: 0, available: 0, borrowed: 0 });
  const [loading, setLoading] = useState(true);
  const [apiBase, setApiBase] = useState('');

  useEffect(() => {
    // Determine API Base URL (default is localhost:5000)
    const host = window.location.hostname;
    const base = `http://${host}:5000/api/v1`;
    setApiBase(base);

    fetch(`${base}/books`)
      .then(res => {
        if (!res.ok) throw new Error('API response error');
        return res.json();
      })
      .then(books => {
        const total = books.length;
        const available = books.filter(b => b.available === true).length;
        const borrowed = total - available;
        setStats({ total, available, borrowed });
        setLoading(false);
      })
      .catch(err => {
        console.error('Error fetching statistics:', err);
        // Load default stats from mock data structure if api fails
        setStats({ total: 5, available: 4, borrowed: 1 });
        setLoading(false);
      });
  }, []);

  return (
    <div className="container">
      {/* Hero Section */}
      <section style={{
        textAlign: 'center',
        padding: '4rem 1.5rem',
        backgroundColor: '#ffffff',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius)',
        boxShadow: 'var(--shadow-sm)',
        marginBottom: '2.5rem',
        marginTop: '1rem'
      }}>
        <h1 style={{
          fontSize: '2.5rem',
          fontWeight: '800',
          color: 'var(--text)',
          letterSpacing: '-0.025em',
          marginBottom: '0.75rem'
        }}>
          Library Book Management System
        </h1>
        <p style={{
          fontSize: '1.125rem',
          color: 'var(--text-muted)',
          maxWidth: '600px',
          margin: '0 auto 2rem auto',
          fontWeight: '400'
        }}>
          Manage books, members and borrowing records in one simple, clean system.
        </p>
        
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to="/books" className="btn btn-primary" style={{ padding: '0.625rem 1.5rem', fontSize: '0.95rem' }}>
            Browse Books
          </Link>
          <Link to="/borrow" className="btn btn-secondary" style={{ padding: '0.625rem 1.5rem', fontSize: '0.95rem' }}>
            Borrow a Book
          </Link>
        </div>
      </section>

      {/* Statistics Section */}
      <section style={{ marginBottom: '2.5rem' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '1.25rem', color: 'var(--text)' }}>
          Library Statistics
        </h2>
        <div className="grid grid-3">
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
            <span style={{ fontSize: '0.875rem', fontWeight: '500', color: 'var(--text-muted)' }}>Total Books</span>
            <span style={{ fontSize: '2.25rem', fontWeight: '700', color: 'var(--text)', lineHeight: 1 }}>
              {loading ? '...' : stats.total}
            </span>
          </div>
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
            <span style={{ fontSize: '0.875rem', fontWeight: '500', color: 'var(--success-text)' }}>Available Books</span>
            <span style={{ fontSize: '2.25rem', fontWeight: '700', color: 'var(--success)', lineHeight: 1 }}>
              {loading ? '...' : stats.available}
            </span>
          </div>
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
            <span style={{ fontSize: '0.875rem', fontWeight: '500', color: 'var(--error-text)' }}>Borrowed Books</span>
            <span style={{ fontSize: '2.25rem', fontWeight: '700', color: 'var(--error)', lineHeight: 1 }}>
              {loading ? '...' : stats.borrowed}
            </span>
          </div>
        </div>
      </section>

      {/* Quick Actions */}
      <section>
        <h2 style={{ fontSize: '1.25rem', fontWeight: '600', marginBottom: '1.25rem', color: 'var(--text)' }}>
          Quick Actions
        </h2>
        <div className="grid grid-3">
          <Link to="/books" className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem', cursor: 'pointer' }}>
            <div style={{ padding: '10px', backgroundColor: 'var(--primary-light)', color: 'var(--primary)', borderRadius: 'var(--radius)' }}>
              <BookOpen size={20} />
            </div>
            <div>
              <h3 style={{ fontSize: '0.95rem', fontWeight: '600', margin: 0 }}>Browse Books</h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.125rem' }}>View inventory & availability</p>
            </div>
          </Link>

          <Link to="/borrow" className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem', cursor: 'pointer' }}>
            <div style={{ padding: '10px', backgroundColor: 'var(--success-bg)', color: 'var(--success)', borderRadius: 'var(--radius)' }}>
              <RefreshCw size={20} />
            </div>
            <div>
              <h3 style={{ fontSize: '0.95rem', fontWeight: '600', margin: 0 }}>Borrow Book</h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.125rem' }}>Create borrowing record</p>
            </div>
          </Link>

          <a 
            href={`${apiBase}/demo/run-demo`} 
            target="_blank" 
            rel="noopener noreferrer" 
            className="card" 
            style={{ display: 'flex', alignItems: 'center', gap: '1rem', cursor: 'pointer' }}
          >
            <div style={{ padding: '10px', backgroundColor: '#f5f5f5', color: '#555555', borderRadius: 'var(--radius)' }}>
              <Database size={20} />
            </div>
            <div>
              <h3 style={{ fontSize: '0.95rem', fontWeight: '600', margin: 0 }}>Database Demo</h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.125rem' }}>Run MongoDB & Validation demo</p>
            </div>
          </a>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
