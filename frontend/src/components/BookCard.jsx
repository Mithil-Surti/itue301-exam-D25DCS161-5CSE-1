import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar } from 'lucide-react';

const BookCard = ({ title, author, category, available, returnDate, bookings, img, totalPages }) => {
  const [showDetails, setShowDetails] = useState(false);
  const navigate = useNavigate();

  // Format date helper
  const formatDate = (dateStr) => {
    if (!dateStr) return 'N/A';
    const date = new Date(dateStr);
    return date.toISOString().split('T')[0]; // Format as YYYY-MM-DD
  };

  // Calculate next available booking slot
  const getNextSlotDates = () => {
    let baseDate = new Date();
    
    if (bookings && bookings.length > 0) {
      // Get the return date of the latest chronological booking
      baseDate = new Date(bookings[bookings.length - 1].returnDate);
    } else if (returnDate) {
      baseDate = new Date(returnDate);
    } else {
      return { startStr: formatDate(baseDate), endStr: formatDate(new Date(baseDate.setDate(baseDate.getDate() + 14))) };
    }

    // Next slot starts 1 day after the latest return date
    const nextStart = new Date(baseDate);
    nextStart.setDate(nextStart.getDate() + 1);

    // Next slot ends 14 days after it starts
    const nextEnd = new Date(nextStart);
    nextEnd.setDate(nextEnd.getDate() + 14);

    return {
      startStr: nextStart.toISOString().split('T')[0],
      endStr: nextEnd.toISOString().split('T')[0]
    };
  };

  const { startStr: nextAvailableStart, endStr: nextAvailableEnd } = getNextSlotDates();

  const handleBookNextSlot = () => {
    navigate('/borrow', {
      state: {
        prefilledBookTitle: title,
        prefilledBorrowDate: nextAvailableStart,
        prefilledReturnDate: nextAvailableEnd
      }
    });
  };

  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', height: '100%' }}>
      <div>
        {/* Stark Monochrome Editorial Book Cover Design */}
        <div style={{
          width: '100%',
          height: '180px',
          backgroundColor: '#000000',
          color: '#ffffff',
          border: '1px solid #000000',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '1.25rem',
          textAlign: 'center',
          marginBottom: '1rem',
          position: 'relative'
        }}>
          {/* Decorative spine boundary line */}
          <div style={{ position: 'absolute', left: '12px', top: '10px', bottom: '10px', width: '1px', backgroundColor: 'rgba(255,255,255,0.25)' }} />
          
          <div style={{ fontSize: '0.65rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.12em', opacity: 0.65, marginBottom: '0.5rem' }}>
            {category}
          </div>
          <h4 style={{ fontSize: '1rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.02em', margin: '0 0 0.5rem 0', lineHeight: 1.2 }}>
            {title}
          </h4>
          <div style={{ width: '25px', height: '1px', backgroundColor: '#ffffff', margin: '0.375rem 0' }} />
          <div style={{ fontSize: '0.75rem', fontStyle: 'italic', opacity: 0.8 }}>
            {author}
          </div>
        </div>

        {/* Book metadata listing */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.375rem', marginBottom: '1.25rem' }}>
          <h3 style={{ fontSize: '1.05rem', fontWeight: '700', color: 'var(--text)', marginBottom: '0.25rem', textTransform: 'uppercase', letterSpacing: '-0.02em' }}>
            {title}
          </h3>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            <span style={{ fontWeight: '600', color: 'var(--text)' }}>Author:</span> {author}
          </div>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            <span style={{ fontWeight: '600', color: 'var(--text)' }}>Category:</span> {category}
          </div>
          {totalPages && (
            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              <span style={{ fontWeight: '600', color: 'var(--text)' }}>Pages:</span> {totalPages}
            </div>
          )}
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        {available ? (
          <span className="badge badge-success">
            <span className="dot" />
            Available
          </span>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <span 
              className="badge badge-error" 
              style={{ cursor: 'pointer' }}
              onClick={() => setShowDetails(!showDetails)}
              title="Click to view reservation schedule"
            >
              <span className="dot" />
              Not Available
            </span>
            {showDetails && (
              <div style={{ 
                fontSize: '0.75rem', 
                color: 'var(--text)', 
                border: '1px dashed var(--border)', 
                padding: '0.75rem', 
                marginTop: '0.25rem',
                lineHeight: 1.4
              }}>
                <div style={{ fontWeight: 700, marginBottom: '0.375rem', textTransform: 'uppercase', letterSpacing: '0.02em', fontSize: '0.7rem' }}>
                  Booked Slots:
                </div>
                {bookings && bookings.length > 0 ? (
                  <ul style={{ listStyle: 'none', paddingLeft: 0, display: 'flex', flexDirection: 'column', gap: '0.375rem' }}>
                    {bookings.map((booking, idx) => (
                      <li key={idx} style={{ borderBottom: idx < bookings.length - 1 ? '1px dashed var(--border-light)' : 'none', paddingBottom: '0.25rem' }}>
                        Slot {idx + 1}: <strong>{formatDate(booking.borrowDate)}</strong> to <strong>{formatDate(booking.returnDate)}</strong>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div>Expected Free: <strong>{formatDate(returnDate)}</strong></div>
                )}
                
                <button
                  onClick={handleBookNextSlot}
                  className="btn btn-primary"
                  style={{
                    width: '100%',
                    marginTop: '0.75rem',
                    padding: '0.375rem 0.75rem',
                    fontSize: '0.7rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.375rem',
                    backgroundColor: '#000000',
                    color: '#ffffff',
                    border: '1px solid #000000'
                  }}
                >
                  <Calendar size={12} />
                  Book Next Slot ({nextAvailableStart})
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default BookCard;
