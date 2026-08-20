import React, { useState, useEffect } from 'react';
import BookCard from '../components/BookCard';
import Loading from '../components/Loading';
import ErrorMessage from '../components/ErrorMessage';
import { Search, RefreshCw } from 'lucide-react';

const BooksPage = () => {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchBooks = async (searchVal = '') => {
    setLoading(true);
    setError(null);
    try {
      const host = window.location.hostname;
      const url = `http://${host}:5000/api/v1/books${searchVal ? `?search=${encodeURIComponent(searchVal)}` : ''}`;
      
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Server returned status: ${response.status}`);
      }
      const data = await response.json();
      setBooks(data);
    } catch (err) {
      console.error('Error fetching books:', err);
      setError('Unable to load books. Please make sure the Express backend server is running and try again.');
    } finally {
      setLoading(false);
    }
  };

  // Fetch books on mount and when search term changes
  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      fetchBooks(searchTerm);
    }, 300); // 300ms debounce

    return () => clearTimeout(delayDebounce);
  }, [searchTerm]);

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
  };

  return (
    <div className="container">
      {/* Page Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '2.5rem' }}>
        <div className="page-header" style={{ marginBottom: 0 }}>
          <h1 className="page-title">Library Books</h1>
          <p className="page-subtitle">Browse all books currently available in the library.</p>
        </div>
        
        {/* Search & Actions */}
        <div style={{ display: 'flex', gap: '0.75rem', width: '100%', maxWidth: '400px' }}>
          <div style={{ position: 'relative', flexGrow: 1 }}>
            <span style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', display: 'flex' }}>
              <Search size={16} />
            </span>
            <input 
              type="text" 
              className="form-control" 
              placeholder="Search by title, author, category..." 
              value={searchTerm}
              onChange={handleSearchChange}
              style={{ paddingLeft: '2.25rem' }}
            />
          </div>
          <button 
            onClick={() => fetchBooks(searchTerm)} 
            className="btn btn-secondary" 
            title="Refresh List"
            style={{ padding: '0.5rem' }}
          >
            <RefreshCw size={16} />
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      {loading ? (
        <Loading message={searchTerm ? 'Searching books...' : 'Loading books...'} />
      ) : error ? (
        <ErrorMessage message={error} />
      ) : books.length === 0 ? (
        <div style={{ 
          textAlign: 'center', 
          padding: '4rem 1.5rem', 
          border: '1px solid var(--border)', 
          borderRadius: 'var(--radius)',
          backgroundColor: '#ffffff',
          color: 'var(--text-muted)'
        }}>
          <p style={{ fontSize: '1rem', fontWeight: 500 }}>No books found.</p>
          {searchTerm && <p style={{ fontSize: '0.85rem', marginTop: '0.25rem' }}>Try refining your search query.</p>}
        </div>
      ) : (
        <div className="grid grid-3">
          {books.map((book) => (
            <BookCard 
              key={book._id}
              title={book.title}
              author={book.author}
              category={book.category}
              available={book.available}
              returnDate={book.returnDate}
              bookings={book.bookings}
              img={book.img}
              totalPages={book.totalPages}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default BooksPage;
