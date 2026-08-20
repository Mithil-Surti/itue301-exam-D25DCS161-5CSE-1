const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const Book = require('../models/Book');
const Member = require('../models/Member');
const Borrowing = require('../models/Borrowing');

/**
 * @route   GET /api/v1/demo/run-demo
 * @desc    Runs a MongoDB demonstration of CRUD operations and Mongoose validation failures
 */
router.get('/run-demo', async (req, res) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({
      success: false,
      message: 'MongoDB is not connected. To run the MongoDB Schema & Validation demo, set a valid MONGO_URI in your backend/.env file and restart the server.'
    });
  }

  const results = {};

  try {
    // ----------------------------------------------------
    // DEMO STEP 1: Clean up any previous demo data to avoid duplicate key errors
    // ----------------------------------------------------
    await Book.deleteMany({ isbn: '9781617291609' });
    await Member.deleteMany({ email: 'demo.member@library.com' });

    // ----------------------------------------------------
    // DEMO STEP 2: Create a Book (Success)
    // ----------------------------------------------------
    const testBook = new Book({
      title: 'MongoDB in Action',
      author: 'Kyle Banker',
      category: 'Technology',
      isbn: '9781617291609',
      available: true,
      img: '/covers/mongodb.png',
      totalPages: 380
    });
    const savedBook = await testBook.save();
    results.createdBook = savedBook;

    // ----------------------------------------------------
    // DEMO STEP 3: Create a Member (Success)
    // ----------------------------------------------------
    const testMember = new Member({
      name: 'Demo Member',
      email: 'demo.member@library.com',
      phone: '1234567890',
      department: 'Computer Science'
    });
    const savedMember = await testMember.save();
    results.createdMember = savedMember;

    // ----------------------------------------------------
    // DEMO STEP 4: Create a Borrowing record (Success)
    // ----------------------------------------------------
    const testBorrowing = new Borrowing({
      memberId: savedMember._id,
      bookId: savedBook._id,
      borrowDate: new Date(),
      returnDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 days later
      status: 'borrowed'
    });
    const savedBorrowing = await testBorrowing.save();
    
    // Update book availability
    savedBook.available = false;
    await savedBook.save();
    
    // ----------------------------------------------------
    // DEMO STEP 5: Read and Populate Document (Success)
    // ----------------------------------------------------
    const populatedBorrowing = await Borrowing.findById(savedBorrowing._id)
      .populate('memberId')
      .populate('bookId');
    results.createdBorrowing = populatedBorrowing;

    // ----------------------------------------------------
    // DEMO STEP 6: Demonstrate Validation Failure (Mongoose Validation)
    // ----------------------------------------------------
    // We try to create a book with missing title
    try {
      const invalidBook = new Book({
        // title is missing! (Required field)
        author: 'Jane Doe',
        category: 'Non-Fiction',
        isbn: '9780000000001',
        totalPages: 240
      });
      await invalidBook.save();
      
      // If it somehow saves, record it (should not happen)
      results.validationFailureTest = "Saved successfully (should have failed)";
    } catch (valErr) {
      if (valErr.name === 'ValidationError') {
        // Extract validation errors nicely
        const errors = Object.values(valErr.errors).map(err => err.message);
        results.validationFailureDemo = {
          success: false,
          message: 'Validation failed',
          errors: errors
        };
      } else {
        throw valErr; // Propagate unexpected errors
      }
    }

    // Return the results of the demonstration
    return res.status(200).json({
      success: true,
      message: 'MongoDB CRUD and Mongoose Validation demonstration executed successfully. Verify records in Compass or Atlas.',
      results
    });

  } catch (error) {
    console.error('Demo error:', error);
    return res.status(500).json({
      success: false,
      message: 'Unexpected error occurred during MongoDB demo execution',
      error: error.message
    });
  }
});

module.exports = router;
