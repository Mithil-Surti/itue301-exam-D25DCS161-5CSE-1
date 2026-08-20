const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const Book = require('../models/Book');
const Borrowing = require('../models/Borrowing');
const mockDb = require('../mockDb');

/**
 * @route   GET /api/v1/books
 * @desc    Get all books (supports search query)
 */
router.get('/', async (req, res, next) => {
  try {
    const { search } = req.query;
    const today = new Date();
    
    if (mongoose.connection.readyState === 1) {
      let query = {};
      if (search) {
        query = {
          $or: [
            { title: { $regex: search, $options: 'i' } },
            { author: { $regex: search, $options: 'i' } },
            { category: { $regex: search, $options: 'i' } }
          ]
        };
      }
      const books = await Book.find(query);
      
      const mappedBooks = [];
      for (const book of books) {
        const bookObj = book.toObject();
        
        // Fetch all active borrowings for this book, sorted chronologically
        const activeBorrowings = await Borrowing.find({ bookId: book._id, status: 'borrowed' })
          .sort({ borrowDate: 1 });
        
        // Check if there is an active borrowing covering today
        const currentBorrowing = activeBorrowings.find(b => {
          const start = new Date(b.borrowDate);
          const end = new Date(b.returnDate);
          // Set hours to 0 to compare dates only
          const startDay = new Date(start.setHours(0,0,0,0));
          const endDay = new Date(end.setHours(23,59,59,999));
          return startDay <= today && today <= endDay;
        });

        // Book is available today only if there is no active borrowing right now
        bookObj.available = !currentBorrowing;
        
        // Attach all current & future bookings
        bookObj.bookings = activeBorrowings.map(b => ({
          borrowDate: b.borrowDate,
          returnDate: b.returnDate
        }));

        // Set returnDate to the current borrowing's end, or fallback to the latest booking's end
        if (currentBorrowing) {
          bookObj.returnDate = currentBorrowing.returnDate;
        } else if (activeBorrowings.length > 0) {
          bookObj.returnDate = activeBorrowings[activeBorrowings.length - 1].returnDate;
        }
        
        // Save the dynamic availability back to the document to keep DB in sync
        if (book.available !== bookObj.available) {
          book.available = bookObj.available;
          await book.save();
        }

        mappedBooks.push(bookObj);
      }
      
      return res.status(200).json(mappedBooks);
    } else {
      // In-memory fallback
      let books = mockDb.books;
      if (search) {
        const searchLower = search.toLowerCase();
        books = books.filter(b => 
          b.title.toLowerCase().includes(searchLower) ||
          b.author.toLowerCase().includes(searchLower) ||
          b.category.toLowerCase().includes(searchLower)
        );
      }
      
      const mappedBooks = books.map(b => {
        const bookCopy = { ...b };
        
        // Get all active mock borrowings, sort chronologically
        const activeBorrowings = mockDb.borrowings.filter(
          borrow => borrow.bookId === b._id && borrow.status === 'borrowed'
        );
        activeBorrowings.sort((a, b) => new Date(a.borrowDate) - new Date(b.borrowDate));
        
        const currentBorrowing = activeBorrowings.find(borrow => {
          const start = new Date(borrow.borrowDate);
          const end = new Date(borrow.returnDate);
          const startDay = new Date(start.setHours(0,0,0,0));
          const endDay = new Date(end.setHours(23,59,59,999));
          return startDay <= today && today <= endDay;
        });

        bookCopy.available = !currentBorrowing;
        bookCopy.bookings = activeBorrowings.map(borrow => ({
          borrowDate: borrow.borrowDate,
          returnDate: borrow.returnDate
        }));

        if (currentBorrowing) {
          bookCopy.returnDate = currentBorrowing.returnDate;
        } else if (activeBorrowings.length > 0) {
          bookCopy.returnDate = activeBorrowings[activeBorrowings.length - 1].returnDate;
        }

        // Keep local memory store in sync
        b.available = bookCopy.available;

        return bookCopy;
      });
      
      return res.status(200).json(mappedBooks);
    }
  } catch (err) {
    next(err);
  }
});

/**
 * @route   POST /api/v1/books
 * @desc    Create a new book
 */
router.post('/', async (req, res, next) => {
  try {
    const { title, author, category, isbn, available } = req.body;
    
    // API Validation
    if (!title) return res.status(400).json({ success: false, message: 'Book title is required' });
    if (!author) return res.status(400).json({ success: false, message: 'Author is required' });
    if (!category) return res.status(400).json({ success: false, message: 'Category is required' });
    if (!isbn) return res.status(400).json({ success: false, message: 'ISBN is required' });

    if (mongoose.connection.readyState === 1) {
      const newBook = new Book({ title, author, category, isbn, available });
      await newBook.save();
      return res.status(201).json(newBook);
    } else {
      const existing = mockDb.books.find(b => b.isbn === isbn);
      if (existing) {
        return res.status(400).json({ success: false, message: 'Book with this ISBN already exists' });
      }

      const newBook = {
        _id: 'book_' + Date.now(),
        title,
        author,
        category,
        isbn,
        available: available !== undefined ? available : true
      };
      mockDb.books.push(newBook);
      return res.status(201).json(newBook);
    }
  } catch (err) {
    if (err.name === 'ValidationError') {
      const messages = Object.values(err.errors).map(val => val.message);
      return res.status(400).json({ success: false, message: 'Validation failed', errors: messages });
    }
    if (err.code === 11000) {
      return res.status(400).json({ success: false, message: 'Book with this ISBN already exists' });
    }
    next(err);
  }
});

module.exports = router;
