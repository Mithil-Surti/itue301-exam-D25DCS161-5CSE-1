import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { User, Mail, Phone, Building, Book, Calendar, CheckCircle, AlertCircle } from 'lucide-react';

const BorrowPage = () => {
  const location = useLocation();

  // Setup default dates: today and 14 days from now
  const getTodayString = () => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  };

  const getTwoWeeksString = () => {
    const future = new Date();
    future.setDate(future.getDate() + 14);
    return future.toISOString().split('T')[0];
  };

  // State values for all Member and Borrow fields
  const [memberName, setMemberName] = useState('');
  const [memberEmail, setMemberEmail] = useState('');
  const [memberPhone, setMemberPhone] = useState('');
  const [memberDepartment, setMemberDepartment] = useState('');
  const [bookTitle, setBookTitle] = useState('');
  const [borrowDate, setBorrowDate] = useState(getTodayString());
  const [returnDate, setReturnDate] = useState(getTwoWeeksString());

  // Check for pre-filled state when navigated from a book card
  useEffect(() => {
    if (location.state) {
      const { prefilledBookTitle, prefilledBorrowDate, prefilledReturnDate } = location.state;
      if (prefilledBookTitle) setBookTitle(prefilledBookTitle);
      if (prefilledBorrowDate) setBorrowDate(prefilledBorrowDate);
      if (prefilledReturnDate) setReturnDate(prefilledReturnDate);
    }
  }, [location.state]);

  // Form submission / UI states
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState(null);
  const [validationErrors, setValidationErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [availableBookTitles, setAvailableBookTitles] = useState([]);

  // Fetch available book titles to help the user input a valid title
  useEffect(() => {
    const host = window.location.hostname;
    fetch(`http://${host}:5000/api/v1/books`)
      .then(res => res.json())
      .then(data => {
        // Only list available books
        const available = data.filter(b => b.available).map(b => b.title);
        setAvailableBookTitles(available);
      })
      .catch(err => console.error('Error pre-loading available books:', err));
  }, [successMessage]);

  // Validate form fields
  const validateForm = () => {
    const errors = {};
    if (!memberName.trim()) {
      errors.memberName = 'Member name is required';
    }
    if (!memberEmail.trim()) {
      errors.memberEmail = 'Member email is required';
    } else if (!/\S+@\S+\.\S+/.test(memberEmail)) {
      errors.memberEmail = 'Please enter a valid email address';
    }
    if (!memberPhone.trim()) {
      errors.memberPhone = 'Member phone number is required';
    }
    if (!memberDepartment.trim()) {
      errors.memberDepartment = 'Member department is required';
    }
    if (!bookTitle.trim()) {
      errors.bookTitle = 'Book title is required';
    }
    if (!borrowDate) {
      errors.borrowDate = 'Borrow date is required';
    }
    if (!returnDate) {
      errors.returnDate = 'Return date is required';
    } else if (new Date(returnDate) < new Date(borrowDate)) {
      errors.returnDate = 'Return date cannot be earlier than borrow date';
    }
    return errors;
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccessMessage(null);
    setApiError('');
    setValidationErrors({});

    const errors = validateForm();
    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors);
      return;
    }

    setLoading(true);
    try {
      const host = window.location.hostname;
      const response = await fetch(`http://${host}:5000/api/v1/borrowings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          memberName,
          memberEmail,
          memberPhone,
          memberDepartment,
          bookTitle,
          borrowDate,
          returnDate,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to create borrowing record');
      }

      // Success
      setSuccessMessage({
        bookTitle: data.borrowing ? data.borrowing.bookTitle : bookTitle,
        memberName: data.borrowing ? data.borrowing.memberName : memberName,
        memberEmail: data.borrowing ? data.borrowing.memberEmail : memberEmail,
        memberPhone: data.borrowing ? data.borrowing.memberPhone : memberPhone,
        memberDepartment: data.borrowing ? data.borrowing.memberDepartment : memberDepartment,
        borrowDate: data.borrowing ? new Date(data.borrowing.borrowDate).toISOString().split('T')[0] : borrowDate,
        returnDate: data.borrowing ? new Date(data.borrowing.returnDate).toISOString().split('T')[0] : returnDate,
      });
      
      // Reset form
      setMemberName('');
      setMemberEmail('');
      setMemberPhone('');
      setMemberDepartment('');
      setBookTitle('');
      setBorrowDate(getTodayString());
      setReturnDate(getTwoWeeksString());
    } catch (err) {
      console.error('Borrow submit error:', err);
      setApiError(err.message || 'Server error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: '640px' }}>
      {/* Page Header */}
      <div className="page-header" style={{ textAlign: 'center' }}>
        <h1 className="page-title">Borrow a Book</h1>
        <p className="page-subtitle">Enter the member and borrowing details below.</p>
      </div>

      {/* Form Card */}
      <div className="card" style={{ padding: '2rem', marginBottom: '2.5rem' }}>
        {/* Success Alert */}
        {successMessage && (
          <div className="alert alert-success" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: '0.75rem', width: '100%' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', width: '100%' }}>
              <CheckCircle size={18} style={{ flexShrink: 0 }} />
              <span><strong>Success! Borrowing Confirmed.</strong></span>
            </div>
            <div style={{ 
              fontSize: '0.85rem', 
              lineHeight: 1.6, 
              borderLeft: '2px solid var(--border)', 
              paddingLeft: '0.75rem', 
              marginTop: '0.25rem', 
              width: '100%', 
              textAlign: 'left',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.25rem'
            }}>
              <div><strong>Book Title:</strong> "{successMessage.bookTitle}"</div>
              <div><strong>Member Name:</strong> {successMessage.memberName}</div>
              <div><strong>Email:</strong> {successMessage.memberEmail}</div>
              <div><strong>Phone Number:</strong> {successMessage.memberPhone}</div>
              <div><strong>Department:</strong> {successMessage.memberDepartment}</div>
              <div><strong>Borrow Date:</strong> {successMessage.borrowDate}</div>
              <div><strong>Return Date:</strong> {successMessage.returnDate}</div>
            </div>
          </div>
        )}

        {/* API Error Alert */}
        {apiError && (
          <div className="alert alert-error">
            <AlertCircle size={18} />
            <span>{apiError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* Member Name */}
          <div className="form-group">
            <label className="form-label" htmlFor="memberName">Member Name</label>
            <div style={{ position: 'relative' }}>
              <span style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', display: 'flex' }}>
                <User size={16} />
              </span>
              <input
                id="memberName"
                type="text"
                className="form-control"
                placeholder="Enter member's full name"
                value={memberName}
                onChange={(e) => setMemberName(e.target.value)}
                style={{ paddingLeft: '2.25rem' }}
              />
            </div>
            {validationErrors.memberName && (
              <span style={{ fontSize: '0.75rem', color: '#ff0000', marginTop: '0.25rem', display: 'block' }}>
                {validationErrors.memberName}
              </span>
            )}
          </div>

          {/* Member Email */}
          <div className="form-group">
            <label className="form-label" htmlFor="memberEmail">Member Email</label>
            <div style={{ position: 'relative' }}>
              <span style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', display: 'flex' }}>
                <Mail size={16} />
              </span>
              <input
                id="memberEmail"
                type="email"
                className="form-control"
                placeholder="Enter member's email (e.g. rahul@library.com)"
                value={memberEmail}
                onChange={(e) => setMemberEmail(e.target.value)}
                style={{ paddingLeft: '2.25rem' }}
              />
            </div>
            {validationErrors.memberEmail && (
              <span style={{ fontSize: '0.75rem', color: '#ff0000', marginTop: '0.25rem', display: 'block' }}>
                {validationErrors.memberEmail}
              </span>
            )}
          </div>

          {/* Member Phone and Department (Grid) */}
          <div className="grid grid-2" style={{ gap: '1.25rem' }}>
            {/* Member Phone */}
            <div className="form-group">
              <label className="form-label" htmlFor="memberPhone">Phone Number</label>
              <div style={{ position: 'relative' }}>
                <span style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', display: 'flex' }}>
                  <Phone size={16} />
                </span>
                <input
                  id="memberPhone"
                  type="text"
                  className="form-control"
                  placeholder="e.g. 9876543210"
                  value={memberPhone}
                  onChange={(e) => setMemberPhone(e.target.value)}
                  style={{ paddingLeft: '2.25rem' }}
                />
              </div>
              {validationErrors.memberPhone && (
                <span style={{ fontSize: '0.75rem', color: '#ff0000', marginTop: '0.25rem', display: 'block' }}>
                  {validationErrors.memberPhone}
                </span>
              )}
            </div>

            {/* Member Department */}
            <div className="form-group">
              <label className="form-label" htmlFor="memberDepartment">Department</label>
              <div style={{ position: 'relative' }}>
                <span style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', display: 'flex' }}>
                  <Building size={16} />
                </span>
                <input
                  id="memberDepartment"
                  type="text"
                  className="form-control"
                  placeholder="e.g. Computer Science"
                  value={memberDepartment}
                  onChange={(e) => setMemberDepartment(e.target.value)}
                  style={{ paddingLeft: '2.25rem' }}
                />
              </div>
              {validationErrors.memberDepartment && (
                <span style={{ fontSize: '0.75rem', color: '#ff0000', marginTop: '0.25rem', display: 'block' }}>
                  {validationErrors.memberDepartment}
                </span>
              )}
            </div>
          </div>

          {/* Book Title */}
          <div className="form-group">
            <label className="form-label" htmlFor="bookTitle">Book Title</label>
            <div style={{ position: 'relative' }}>
              <span style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', display: 'flex' }}>
                <Book size={16} />
              </span>
              <input
                id="bookTitle"
                type="text"
                className="form-control"
                placeholder="Type book title (e.g. The Great Gatsby)"
                value={bookTitle}
                onChange={(e) => setBookTitle(e.target.value)}
                style={{ paddingLeft: '2.25rem' }}
                list="books-datalist"
              />
              <datalist id="books-datalist">
                {availableBookTitles.map((title, idx) => (
                  <option key={idx} value={title} />
                ))}
              </datalist>
            </div>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
              Suggestions: {availableBookTitles.length > 0 ? availableBookTitles.slice(0, 3).join(', ') : 'No books available'}
            </p>
            {validationErrors.bookTitle && (
              <span style={{ fontSize: '0.75rem', color: '#ff0000', marginTop: '0.25rem', display: 'block' }}>
                {validationErrors.bookTitle}
              </span>
            )}
          </div>

          {/* Date Grid */}
          <div className="grid grid-2" style={{ gap: '1.25rem', marginBottom: '1.5rem' }}>
            {/* Borrow Date */}
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor="borrowDate">Borrow Date</label>
              <div style={{ position: 'relative' }}>
                <span style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', display: 'flex' }}>
                  <Calendar size={16} />
                </span>
                <input
                  id="borrowDate"
                  type="date"
                  className="form-control"
                  value={borrowDate}
                  onChange={(e) => setBorrowDate(e.target.value)}
                  style={{ paddingLeft: '2.25rem' }}
                />
              </div>
              {validationErrors.borrowDate && (
                <span style={{ fontSize: '0.75rem', color: '#ff0000', marginTop: '0.25rem', display: 'block' }}>
                  {validationErrors.borrowDate}
                </span>
              )}
            </div>

            {/* Return Date */}
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor="returnDate">Return Date</label>
              <div style={{ position: 'relative' }}>
                <span style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', display: 'flex' }}>
                  <Calendar size={16} />
                </span>
                <input
                  id="returnDate"
                  type="date"
                  className="form-control"
                  value={returnDate}
                  onChange={(e) => setReturnDate(e.target.value)}
                  style={{ paddingLeft: '2.25rem' }}
                />
              </div>
              {validationErrors.returnDate && (
                <span style={{ fontSize: '0.75rem', color: '#ff0000', marginTop: '0.25rem', display: 'block' }}>
                  {validationErrors.returnDate}
                </span>
              )}
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
            style={{ width: '100%', padding: '0.75rem 1rem', fontSize: '0.9rem', marginTop: '1rem' }}
          >
            {loading ? 'Processing...' : 'Borrow Book'}
          </button>
        </form>
      </div>

      {/* State Demonstration Section */}
      {(memberName || memberEmail || memberPhone || memberDepartment) && (
        <section style={{
          backgroundColor: '#ffffff',
          border: '1px dashed var(--border)',
          borderRadius: 'var(--radius)',
          padding: '1.5rem',
          textAlign: 'left'
        }}>
          <h4 style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '1rem' }}>
            React State Demonstration (Live Preview)
          </h4>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.9rem' }}>
            {memberName && (
              <div>
                <strong>Name:</strong> <span style={{ textDecoration: 'underline' }}>{memberName}</span>
              </div>
            )}
            {memberEmail && (
              <div>
                <strong>Email:</strong> <span style={{ textDecoration: 'underline' }}>{memberEmail}</span>
              </div>
            )}
            {memberPhone && (
              <div>
                <strong>Phone:</strong> <span style={{ textDecoration: 'underline' }}>{memberPhone}</span>
              </div>
            )}
            {memberDepartment && (
              <div>
                <strong>Department:</strong> <span style={{ textDecoration: 'underline' }}>{memberDepartment}</span>
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
};

export default BorrowPage;
