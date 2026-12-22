// | Method | Endpoint | Purpose |
// |---|---|---|
// | GET | `/api/books` | Get all books |
// | POST | `/api/books` | Add a new book |
// | GET | `/api/books/:id` | Get book by ID |
// | PUT | `/api/books/:id` | Update book |
// | DELETE | `/api/books/:id` | Delete book |

const bookModel = require("../models/Book");
const categoryModel = require("../models/Category");
const mongoose = require("mongoose");

async function getAllBooks(req, res) {
  try {
    const books = await bookModel.find({}).populate('category');
    res.status(200).json(books);
  } catch (error) {
    console.error("book controllers error : ", error);
    res.status(500).json({
      message: "error in getAllBook controller",
    });
  }
}

async function getBookById(req, res) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "invalid book ID",
      });
    }

    const book = await bookModel.findById(req.params.id).populate('category');

    if (!book) {
      res.status(404).json({
        message: "book not found",
      });
      return;
    } else {
      res.status(200).json(book);
    }
  } catch (error) {
    console.error("book controllers error : ", error);
    res.status(500).json({
      message: "error in addBook controller",
    });
  }
}

async function addBook(req, res) {
  try {
    if (!mongoose.isValidObjectId(req.body.category)) {
      return res.status(400).json({
        message: "invalid category reference",
      });
    }

    const category = await categoryModel.findById(req.body.category);
    if (!category) {
      return res.status(404).json({
        message: "category not found",
      });
    }

    const book = await bookModel.create(req.body);

    res.status(201).json(book);
  } catch (error) {
    console.error("book controllers error : ", error);
    res.status(500).json({
      message: "error in addBook controller",
    });
  }
}

async function updateBook(req, res) {
  try {
    const id = req.params.id;
    const updatedBook = req.body;
    const book = await bookModel.findByIdAndUpdate(id, updatedBook, {
      new: true,
      runValidators: true,
    });

    if (!book) {
      res.status(404).json({
        message: "book not found",
      });
      return;
    } else {
      res.status(200).json(book);
    }
  } catch (error) {
    console.error("book controllers error : ", error);
    res.status(500).json({
      message: "error in updateBook controller",
    });
  }
}
async function deleteBook(req, res) {
  try {
    const id = req.params.id;
    const book = await bookModel.findByIdAndDelete(id, {
      new: true,
      runValidators: true,
    });

    if (!book) {
      res.status(404).json({
        message: "book not found",
      });
      return;
    } else {
      res.status(200).json(book);
    }
  } catch (error) {
    console.error("book controllers error : ", error);
    res.status(500).json({
      message: "error in deleteBook controller",
    });
  }
}

const bookControllers = {
  getAllBooks,
  getBookById,
  addBook,
  updateBook,
  deleteBook,
};

module.exports = bookControllers;
