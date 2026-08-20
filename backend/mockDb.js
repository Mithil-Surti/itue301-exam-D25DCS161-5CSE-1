// In-memory Mock Database fallback for books, members, and borrowings

const mockBooks = [
  {
    _id: "book_001",
    title: "The Great Gatsby",
    author: "F. Scott Fitzgerald",
    category: "Fiction",
    isbn: "9780743273565",
    available: true,
    img: "/covers/gatsby.png",
    totalPages: 180
  },
  {
    _id: "book_002",
    title: "To Kill a Mockingbird",
    author: "Harper Lee",
    category: "Fiction",
    isbn: "9780061120084",
    available: true,
    img: "/covers/mockingbird.png",
    totalPages: 281
  },
  {
    _id: "book_003",
    title: "1984",
    author: "George Orwell",
    category: "Dystopian",
    isbn: "9780451524935",
    available: false,
    img: "/covers/1984.png",
    totalPages: 328
  },
  {
    _id: "book_004",
    title: "Pride and Prejudice",
    author: "Jane Austen",
    category: "Romance",
    isbn: "9780141439518",
    available: true,
    img: "/covers/pride.png",
    totalPages: 279
  },
  {
    _id: "book_005",
    title: "The Hobbit",
    author: "J.R.R. Tolkien",
    category: "Fantasy",
    isbn: "9780547928227",
    available: true,
    img: "/covers/hobbit.png",
    totalPages: 310
  }
];

const mockMembers = [
  {
    _id: "member_001",
    name: "Rahul Sharma",
    email: "rahul@library.com",
    phone: "9876543210",
    department: "Computer Science"
  },
  {
    _id: "member_002",
    name: "Ananya Patel",
    email: "ananya@library.com",
    phone: "9123456789",
    department: "Information Technology"
  }
];

const mockBorrowings = [
  {
    _id: "borrow_001",
    memberId: "member_001",
    memberName: "Rahul Sharma",
    memberEmail: "rahul@library.com",
    memberPhone: "9876543210",
    memberDepartment: "Computer Science",
    bookId: "book_003",
    bookTitle: "1984",
    borrowDate: new Date("2026-08-10T10:00:00.000Z"),
    returnDate: new Date("2026-08-24T10:00:00.000Z"),
    status: "borrowed"
  }
];

module.exports = {
  books: mockBooks,
  members: mockMembers,
  borrowings: mockBorrowings
};
