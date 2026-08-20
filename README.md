# Library Book Management System

A complete, functional, and modern **Library Book Management System** built with a separated React frontend and Node.js + Express.js backend connected to MongoDB/Mongoose.

The application is styled with a highly professional, minimalistic, dashboard-style interface using a clean palette, subtle shadows, and rounded cards.

---

## Features

### Frontend (React)
- **Component Architecture**: Highly modular structure with reusable components (`Navbar`, `BookCard`, `Footer`, `Loading`, `ErrorMessage`).
- **Routing**: Client-side routing with `react-router-dom` on paths `/`, `/books`, and `/borrow` (without page reloads).
- **Home Page / Dashboard**: Dynamic landing page displaying total, available, and borrowed book statistics in real time.
- **Books Page**: Consumes the backend API with loading, error, and empty states. Includes a live search filter.
- **Borrow Page**: Controlled form inputs using `useState`, instant input validation, a dynamic live preview showing state changes ("Borrowing for [Member]"), and asynchronous submission to the backend.

### Backend (Express & MongoDB)
- **REST APIs**:
  - `GET /api/v1/books` - Retrieve all books (with search query filtering).
  - `GET /api/v1/borrowings` - Retrieve borrowing records with populated member and book references.
  - `POST /api/v1/borrowings` - Validate inputs, check book availability, auto-register members, create a borrowing document, and mark the book as unavailable.
- **Custom Middleware**:
  - `requestLogger`: Applied globally. Logs `[METHOD] [PATH] [TIMESTAMP]` dynamically for every request.
  - **Global Error Handler**: Catches all unhandled errors and returns formatted, clean JSON responses (`500 Internal Server Error`) instead of raw stack traces.
- **Mongoose Schemas**:
  - `Book`: Title, Author, Category, ISBN (unique), and Availability.
  - `Member`: Name, Email (unique), Phone, and Department.
  - `Borrowing`: References to Book and Member, Borrow Date, Return Date, and Status (enum: `borrowed`, `returned`, `overdue`).

### Special Viva Demonstrations
- **MongoDB CRUD & Validation Demo**: A dedicated endpoint `/api/v1/demo/run-demo` executes successful database operations and purposefully triggers a Mongoose validation failure, catching and returning it in a structured JSON format to show how model validations operate.
- **Hybrid Support**: Automatically falls back to in-memory database arrays if MongoDB is not connected, guaranteeing the REST APIs remain functional under any testing environment.

---

## Port Configurations

To avoid local conflicts with other development servers (e.g. projects running on `5173`), this project is configured to use:
- **Frontend Port**: `5180` (accessible at http://localhost:5180)
- **Backend Port**: `5000` (accessible at http://localhost:5000)

---

## Environment Variables

Create a file named `.env` in the `backend/` directory using the following keys (see `backend/.env.example` as a template):

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/library-book-management
```

*Note: The backend automatically falls back to an in-memory database if no `MONGO_URI` is provided.*

---

## Getting Started

### 1. MongoDB Setup
Make sure MongoDB is running on your machine (default port: `27017`), or retrieve a MongoDB Atlas connection string. Add this connection string to `backend/.env` under `MONGO_URI`.

### 2. Backend Setup & Seeding
Navigate to the backend directory, install dependencies, seed the initial database, and start the server:

```bash
# Open terminal 1
cd backend
npm install

# Seed the database (runs once to insert sample books/members)
node seed.js

# Start the Express server (starts on Port 5000)
npm start
```

### 3. Frontend Setup
In a new terminal window, navigate to the frontend directory, install dependencies, and start the Vite dev server:

```bash
# Open terminal 2
cd frontend
npm install

# Start the Vite development server (starts on Port 5180)
npm run dev
```

Open your browser and navigate to **[http://localhost:5180](http://localhost:5180)** to view the application.

### 4. Running the MongoDB Demo Route
To demonstrate database operations and validation handling to examiners:
1. Open **[http://localhost:5000/api/v1/demo/run-demo](http://localhost:5000/api/v1/demo/run-demo)** in your browser or make a GET request.
2. The response will return a structured JSON document showcasing a successfully saved Book, Member, populated Borrowing record, and a handled validation failure indicating that "Book title is required".
