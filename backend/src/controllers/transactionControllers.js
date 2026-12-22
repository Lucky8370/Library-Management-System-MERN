const mongoose = require("mongoose");
const transactionModel = require("../models/Transaction");
const bookModel = require("../models/Book");
const userModel = require("../models/User");

async function issueBook(req, res) {
  let session;
  try {
    // session creates
    session = await mongoose.startSession();

    let transDoc;

    // transaction starts
    await session.withTransaction(async () => {
      const { studentId, bookId } = req.body;
      const user = await userModel.findById(studentId).session(session);
      const book = await bookModel.findById(bookId).session(session);

      if (!user) {
        throw createHttpError(404, "Student not found");
      } else if (user.role !== "student") {
        throw createHttpError(403, "Only students can borrow books");
      } else if (!user.isActive) {
        throw createHttpError(403, "Student account is inactive");
      }

      if (!book) {
        throw createHttpError(404, "Book not found");
      }

      const bookCopiesDecrease = await bookModel.findOneAndUpdate(
        { _id: bookId, availableCopies: { $gt: 0 } }, // find document where id was bookId and availableCopies was gretter than 0.
        { $inc: { availableCopies: -1 } }, // decrease it by 1.
        { new: true, session }, // it gives doc after update , and session for telling mongoose that - Execute this database operation as part of this session
      );
      if (!bookCopiesDecrease) {
        throw createHttpError(
          409,
          "The book may exist but have no available copies.",
        );
      }

      const dueDate = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000); // + 14 days

      transDoc = await transactionModel.create(
        [
          {
            student: user,
            book: book,
            issuedBy: req.user.id,
            dueDate: dueDate,
          },
        ],
        { session },
      );
    });

    const document = transDoc[0];

    res
      .status(201)
      .json({ message: "successfully created transaction", document });
  } catch (error) {
    console.error("error in issueBook: ", error);
    return res.status(error.statusCode || 500).json({
      message: error.statusCode ? error.message : "internal server error",
    });
  } finally {
    if (session) {
      // session ends
      await session.endSession();
    }
  }
}

function createHttpError(statusCode, message) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

async function returnBook(req, res) {
  let session;
  try {
    session = await mongoose.startSession();

    await session.withTransaction(async () => {
      const transactionId = req.params.id;

      const transaction = await transactionModel
        .findById(transactionId)
        .populate("student")
        .populate("book")
        .session(session);

      if (!transaction) {
        throw createHttpError(404, "transaction not found");
      }
      if (transaction.status === "returned") {
        throw createHttpError(409, "already returned");
      }

      const associatedBook = transaction.book;
      if (!associatedBook) {
        throw createHttpError(404, "Associated book not found");
      }

      const updatedTrans = await transactionModel.findOneAndUpdate(
        {
          _id: transactionId,
          status: "issued",
        },
        {
          $set: {
            status: "returned",
            returnDate: new Date(),
          },
        },
        {
          new: true,
          session,
        },
      );
      if (!updatedTrans) {
        throw createHttpError(409, "not found or was already returned.");
      }

      associatedBook.availableCopies = associatedBook.availableCopies + 1;
      await associatedBook.save({ session });
    });

    return res.status(200).json({ message: "successfully returned the book" });
  } catch (error) {
    console.error("error in returnBook: ", error);
    return res
      .status(error.statusCode || 500)
      .json({ message: error.message ? error.message : "error in returnBook" });
  } finally {
    if (session) {
      await session.endSession();
    }
  }
}

async function getAllTransactions(req, res) {
  try {
    const allTransaction = await transactionModel
      .find({})
      .populate("student", "name email role")
      .populate("book", "title author isbn")
      .populate("issuedBy", "name role");

    return res.status(200).json({
      message: "Transactions fetched successfully",
      transactions: allTransaction,
    });
  } catch (error) {
    console.error("error in getAllTransaction: ", error);
    res.status(500).json({ message: "error in getAllTransaction" });
  }
}

async function getMyTransactions(req, res) {
  try {
    const studentId = req.user.id;
    const myTransaction = await transactionModel
      .find({ student: studentId })
      .populate("book", "title author isbn")
      .populate("issuedBy", "name role");
    return res.status(200).json(myTransaction);
  } catch (error) {
    console.error("error in getAllTransaction: ", error);
    res.status(500).json({ message: "error in getAllTransaction" });
  }
}

const transactionControllers = {
  issueBook,
  returnBook,
  getAllTransactions,
  getMyTransactions,
};

module.exports = transactionControllers;
