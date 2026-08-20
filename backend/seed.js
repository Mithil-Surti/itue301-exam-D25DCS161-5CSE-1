const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const Book = require('./models/Book');
const Member = require('./models/Member');

const sampleBooks = [
  {
    title: "The Great Gatsby",
    author: "F. Scott Fitzgerald",
    category: "Fiction",
    isbn: "9780743273565",
    available: true,
    img: "/covers/gatsby.png",
    totalPages: 180
  },
  {
    title: "To Kill a Mockingbird",
    author: "Harper Lee",
    category: "Fiction",
    isbn: "9780061120084",
    available: true,
    img: "/covers/mockingbird.png",
    totalPages: 281
  },
  {
    title: "1984",
    author: "George Orwell",
    category: "Dystopian",
    isbn: "9780451524935",
    available: true,
    img: "/covers/1984.png",
    totalPages: 328
  },
  {
    title: "Pride and Prejudice",
    author: "Jane Austen",
    category: "Romance",
    isbn: "9780141439518",
    available: true,
    img: "/covers/pride.png",
    totalPages: 279
  },
  {
    title: "The Hobbit",
    author: "J.R.R. Tolkien",
    category: "Fantasy",
    isbn: "9780547928227",
    available: true,
    img: "/covers/hobbit.png",
    totalPages: 310
  }
];

const sampleMembers = [
  {
    name: "Rahul Sharma",
    email: "rahul@library.com",
    phone: "9876543210",
    department: "Computer Science"
  },
  {
    name: "Ananya Patel",
    email: "ananya@library.com",
    phone: "9123456789",
    department: "Information Technology"
  }
];

async function seedDatabase() {
  const mongoUri = process.env.MONGO_URI;
  if (!mongoUri) {
    console.error('MONGO_URI is not set in backend/.env');
    process.exit(1);
  }

  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(mongoUri);
    console.log('Connected to database. Seeding data...');

    // Clean existing data
    await Book.deleteMany({});
    await Member.deleteMany({});
    
    // Seed new data
    const insertedBooks = await Book.insertMany(sampleBooks);
    console.log(`Successfully seeded ${insertedBooks.length} books.`);

    const insertedMembers = await Member.insertMany(sampleMembers);
    console.log(`Successfully seeded ${insertedMembers.length} members.`);

    console.log('Seeding complete. Disconnecting...');
    await mongoose.disconnect();
    console.log('Disconnected from database.');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
}

seedDatabase();
