const fs = require('fs');
const axios = require('axios');
const express = require('express');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();

// ------------------ Routes (existing) ------------------

// Register
public_users.post("/register", (req,res) => {
    const username = req.body.username;
    const password = req.body.password;

    if (!username || !password) {
        return res.status(400).json({ message: "Username and password are required" });
    }

    if (!isValid(username)) {
        return res.status(409).json({ message: "Username already exists" });
    }

    users.push({ username, password });
    return res.status(201).json({ message: "User registered successfully" });
});

// Get all books
public_users.get('/',function (req, res) {
   return res.status(200).json(JSON.stringify(books));
});

// Get book by ISBN
public_users.get('/isbn/:isbn',function (req, res) {
  const isbn =req.params.isbn;
  const book = books[isbn];
  
  if (book) return res.status(200).json(book);
  else return res.status(404).json({ message: "Book not found" });
});
  
// Get book by author
public_users.get('/author/:author',function (req, res) {
  const author = req.params.author;
  let result=[];
  for(let key in books){
    if(books[key].author === author){
        result.push(books[key]);
    }
  }

  if (result.length > 0) return res.status(200).json(result);
  else return res.status(404).json({ message: "No books found for this author" });
});

// Get book by title
public_users.get('/title/:title',function (req, res) {
  const title = req.params.title;
  let result=[];
  for(let key in books){
    if(books[key].title === title){
        result.push(books[key]);
    }
  }

  if (result.length > 0) return res.status(200).json(result);
  else return res.status(404).json({ message: "No books found for this title" });
});

// Get book review
public_users.get('/review/:isbn',function (req, res) {
  const isbn = req.params.isbn;
  const book=books[isbn];

  if (book) return res.status(200).json(book.reviews);
  else return res.status(404).json({ message: "No books found for this review" });
});

// ------------------ Async Tasks with file output ------------------
async function saveToFile(filename, data) {
    fs.writeFileSync(filename, JSON.stringify(data, null, 2));
}

// Task 10
async function getAllBooks() {
    try {
        const response = await axios.get('http://localhost:5000/');
        console.log("Task 10 - All Books:", response.data);
        await saveToFile('task10.txt', response.data);
    } catch (err) {
        console.error(err.message);
    }
}

// Task 11
function getBookByISBN(isbn) {
    axios.get(`http://localhost:5000/isbn/${isbn}`)
        .then(response => {
            console.log("Task 11 - Book by ISBN:", response.data);
            saveToFile('task11.txt', response.data);
        })
        .catch(err => console.error(err.message));
}

// Task 12
async function getBooksByAuthor(author) {
    try {
        const response = await axios.get(`http://localhost:5000/author/${encodeURIComponent(author)}`);
        console.log("Task 12 - Books by Author:", response.data);
        await saveToFile('task12.txt', response.data);
    } catch (err) {
        console.error(err.message);
    }
}

// Task 13
function getBooksByTitle(title) {
    axios.get(`http://localhost:5000/title/${encodeURIComponent(title)}`)
        .then(response => {
            console.log("Task 13 - Books by Title:", response.data);
            saveToFile('task13.txt', response.data);
        })
        .catch(err => console.error(err.message));
}

// ------------------ Run all tasks ------------------
async function runTasks() {
    await getAllBooks();
    getBookByISBN(1);
    await getBooksByAuthor("Chinua Achebe");
    getBooksByTitle("Things Fall Apart");
}

runTasks();

module.exports = {
    getAllBooks,
    getBookByISBN,
    getBooksByAuthor,
    getBooksByTitle,
    general: public_users
};
