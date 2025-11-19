const express = require("express");
const app = express();
const port = 3000;

app.use(express.json());

let books = [
  { id: 1, title: "Laskar Pelangi", author: "Andrea Hirata", available: true },
  { id: 2, title: "Bumi", author: "Tere Liye", available: true },
  { id: 3, title: "Harry Potter", author: "J.K. Rowling", available: true },
];

let loans = [];
let nextBookId = 4;
let nextLoanId = 1;

// cek server
app.get("/", (req, res) => {
  res.send("API Sistem Pinjaman Buku jalan 🚀");
});

// 1. Lihat semua buku
app.get("/books", (req, res) => {
  res.json(books);
});

// 2. Tambah buku
app.post("/books", (req, res) => {
  const { title, author } = req.body;

  if (!title || !author) {
    return res.status(400).json({ message: "title dan author wajib diisi" });
  }

  const newBook = {
    id: nextBookId++,
    title,
    author,
    available: true,
  };

  books.push(newBook);
  res.status(201).json(newBook);
});

// 3. Pinjam buku
app.post("/loans", (req, res) => {
  const { bookId, borrower } = req.body;

  if (!bookId || !borrower) {
    return res.status(400).json({ message: "bookId dan borrower wajib diisi" });
  }

  const book = books.find((b) => b.id === bookId);

  if (!book) {
    return res.status(404).json({ message: "Buku tidak ditemukan" });
  }

  if (!book.available) {
    return res.status(400).json({ message: "Buku sedang dipinjam orang lain" });
  }

  book.available = false;

  const newLoan = {
    id: nextLoanId++,
    bookId: book.id,
    borrower,
    dateBorrowed: new Date(),
    returned: false,
  };

  loans.push(newLoan);

  res.status(201).json({
    message: "Buku berhasil dipinjam",
    loan: newLoan,
  });
});

// 4. Lihat semua pinjaman
app.get("/loans", (req, res) => {
  res.json(loans);
});

// 5. Balikin buku
app.post("/loans/:id/return", (req, res) => {
  const loanId = parseInt(req.params.id);

  const loan = loans.find((l) => l.id === loanId);

  if (!loan) {
    return res.status(404).json({ message: "Data pinjaman tidak ditemukan" });
  }

  if (loan.returned) {
    return res.status(400).json({ message: "Buku ini sudah dikembalikan sebelumnya" });
  }

  loan.returned = true;

  const book = books.find((b) => b.id === loan.bookId);
  if (book) {
    book.available = true;
  }

  res.json({
    message: "Buku berhasil dikembalikan",
    loan,
  });
});

// SERVER LISTEN
app.listen(port, () => {
  console.log(`Server jalan di http://localhost:${port}`);
});

