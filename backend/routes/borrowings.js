const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const Book = require('../models/Book');
const Member = require('../models/Member');
const Borrowing = require('../models/Borrowing');
const mockDb = require('../mockDb');

// Helper to format Date to YYYY-MM-DD
const formatDateStr = (date) => {
  return new Date(date).toISOString().split('T')[0];
};

/**
 * @route   GET /api/v1/borrowings
 * @desc    Get all borrowing records
 */
router.get('/', async (req, res, next) => {
  try {
    if (mongoose.connection.readyState === 1) {
      const borrowings = await Borrowing.find({})
        .populate('memberId', 'name email phone department')
        .populate('bookId', 'title author category isbn');
      
      const mapped = borrowings.map(b => ({
        _id: b._id,
        memberId: b.memberId ? b.memberId._id : null,
        memberName: b.memberId ? b.memberId.name : 'Unknown Member',
        memberEmail: b.memberId ? b.memberId.email : 'N/A',
        memberPhone: b.memberId ? b.memberId.phone : 'N/A',
        memberDepartment: b.memberId ? b.memberId.department : 'N/A',
        bookId: b.bookId ? b.bookId._id : null,
        bookTitle: b.bookId ? b.bookId.title : 'Unknown Book',
        borrowDate: b.borrowDate,
        returnDate: b.returnDate,
        status: b.status
      }));
      
      return res.status(200).json(mapped);
    } else {
      return res.status(200).json(mockDb.borrowings);
    }
  } catch (err) {
    next(err);
  }
});

/**
 * @route   POST /api/v1/borrowings
 * @desc    Create a new borrowing record (supports overlapping date reservation check)
 */
router.post('/', async (req, res, next) => {
  try {
    const { 
      memberName, 
      memberEmail, 
      memberPhone, 
      memberDepartment, 
      bookTitle, 
      borrowDate, 
      returnDate 
    } = req.body;

    // API Input Validations
    if (!memberName) return res.status(400).json({ success: false, message: 'Member name is required' });
    if (!memberEmail) return res.status(400).json({ success: false, message: 'Member email is required' });
    if (!memberPhone) return res.status(400).json({ success: false, message: 'Member phone number is required' });
    if (!memberDepartment) return res.status(400).json({ success: false, message: 'Member department is required' });
    if (!bookTitle) return res.status(400).json({ success: false, message: 'Book title is required' });
    if (!borrowDate) return res.status(400).json({ success: false, message: 'Borrow date is required' });
    if (!returnDate) return res.status(400).json({ success: false, message: 'Return date is required' });

    const newStart = new Date(borrowDate);
    const newEnd = new Date(returnDate);

    if (newEnd < newStart) {
      return res.status(400).json({ success: false, message: 'Return date cannot be earlier than borrow date' });
    }

    if (mongoose.connection.readyState === 1) {
      // 1. Find the Book
      const book = await Book.findOne({ title: { $regex: new RegExp(`^${bookTitle}$`, 'i') } });
      if (!book) {
        return res.status(404).json({
          success: false,
          message: `Book with title "${bookTitle}" was not found in the library.`
        });
      }

      // 2. Overlap Date Check: Find any active borrowings for this book
      const activeBorrowings = await Borrowing.find({ bookId: book._id, status: 'borrowed' });
      const overlap = activeBorrowings.find(existing => {
        const existStart = new Date(existing.borrowDate);
        const existEnd = new Date(existing.returnDate);
        return newStart < existEnd && existStart < newEnd;
      });

      if (overlap) {
        return res.status(400).json({
          success: false,
          message: `Booking conflict: The book is already reserved/borrowed from ${formatDateStr(overlap.borrowDate)} to ${formatDateStr(overlap.returnDate)}. Please choose a borrow date on or after ${formatDateStr(overlap.returnDate)}.`
        });
      }

      // 3. Find or Create the Member
      let member = await Member.findOne({ email: memberEmail.toLowerCase().trim() });
      if (!member) {
        member = new Member({
          name: memberName,
          email: memberEmail.toLowerCase().trim(),
          phone: memberPhone,
          department: memberDepartment
        });
        await member.save();
      } else {
        member.name = memberName;
        member.phone = memberPhone;
        member.department = memberDepartment;
        await member.save();
      }

      // 4. Create the Borrowing Record
      const borrowing = new Borrowing({
        memberId: member._id,
        bookId: book._id,
        borrowDate: newStart,
        returnDate: newEnd,
        status: 'borrowed'
      });
      await borrowing.save();

      // 5. Update Book Availability if the borrowing starts today or in the past
      // (If it is a future reservation, the book remains available for current borrowing slots)
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      if (newStart <= today) {
        book.available = false;
        await book.save();
      }

      return res.status(201).json({
        success: true,
        message: newStart > today 
          ? `Book reserved successfully for a future slot starting ${formatDateStr(newStart)}.`
          : `Book borrowed successfully.`,
        borrowing: {
          _id: borrowing._id,
          memberName: member.name,
          memberEmail: member.email,
          memberPhone: member.phone,
          memberDepartment: member.department,
          bookTitle: book.title,
          borrowDate: borrowing.borrowDate,
          returnDate: borrowing.returnDate,
          status: borrowing.status
        }
      });

    } else {
      // In-memory fallback logic
      const book = mockDb.books.find(b => b.title.toLowerCase() === bookTitle.toLowerCase());
      if (!book) {
        return res.status(404).json({
          success: false,
          message: `Book with title "${bookTitle}" was not found in the library.`
        });
      }

      // Overlap Date Check in memory
      const activeBorrowings = mockDb.borrowings.filter(b => b.bookId === book._id && b.status === 'borrowed');
      const overlap = activeBorrowings.find(existing => {
        const existStart = new Date(existing.borrowDate);
        const existEnd = new Date(existing.returnDate);
        return newStart < existEnd && existStart < newEnd;
      });

      if (overlap) {
        return res.status(400).json({
          success: false,
          message: `Booking conflict: The book is already borrowed in-memory from ${formatDateStr(overlap.borrowDate)} to ${formatDateStr(overlap.returnDate)}. Please choose a borrow date on or after ${formatDateStr(overlap.returnDate)}.`
        });
      }

      // Member create/update in-memory
      let member = mockDb.members.find(m => m.email.toLowerCase() === memberEmail.toLowerCase().trim());
      if (!member) {
        member = {
          _id: 'member_' + Date.now(),
          name: memberName,
          email: memberEmail.toLowerCase().trim(),
          phone: memberPhone,
          department: memberDepartment
        };
        mockDb.members.push(member);
      } else {
        member.name = memberName;
        member.phone = memberPhone;
        member.department = memberDepartment;
      }

      // Create borrowing in-memory
      const newBorrowing = {
        _id: 'borrow_' + Date.now(),
        memberId: member._id,
        memberName: member.name,
        memberEmail: member.email,
        memberPhone: member.phone,
        memberDepartment: member.department,
        bookId: book._id,
        bookTitle: book.title,
        borrowDate: newStart,
        returnDate: newEnd,
        status: 'borrowed'
      };
      mockDb.borrowings.push(newBorrowing);

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      if (newStart <= today) {
        book.available = false;
      }

      return res.status(201).json({
        success: true,
        message: newStart > today 
          ? `Book reserved successfully (In-Memory) starting ${formatDateStr(newStart)}.`
          : `Book borrowed successfully (In-Memory).`,
        borrowing: newBorrowing
      });
    }
  } catch (err) {
    if (err.name === 'ValidationError') {
      const messages = Object.values(err.errors).map(val => val.message);
      return res.status(400).json({ success: false, message: 'Validation failed', errors: messages });
    }
    next(err);
  }
});

module.exports = router;
