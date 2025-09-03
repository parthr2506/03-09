const express = require("express");
const { getDb, connectToDb } = require("./db");
const { ObjectId } = require("mongodb");

const app = express();
app.use(express.json())

let db
connectToDb((error) => {
    if (!error) {
        app.listen(5000, () => {
            console.log("Listening on 5000....")
        })

    }
    db = getDb()
})
app.get("/books", (req, res) => {
    const page = req.query.p || 0;
    const booksPerPage = 3
    let books = []
    db.collection("books")
        .find()
        .sort({ author: 1 })
        .skip(page * booksPerPage)//this will do the paging only 3 items per page
        .limit(booksPerPage)
        .forEach(book => books.push(book))
        .then(() => {
            res.status(200).json(books)
        })
        .catch(() => {
            res.status(500).json({ message: "Cannot find Books" })
        })
})
app.get("/books/:id", (req, res) => {
    db.collection("books")
        .findOne({ _id: new ObjectId(req.params.id) })
        .then((doc) => {
            res.status(200).json(doc)
        })
        .catch((error) => {
            res.status(500).json({ error: "Cannot find Single Book" })
        })
})
app.post("/books/post", (req, res) => {
    const book = req.body
    db.collection("books")
        .insertOne(book)
        .then((result) => {
            res.status(201).json(result)
        })
        .catch((error) => {
            res.status(500).json({ error: "error" })
        })
})

app.delete("/books/:id", (req, res) => {
    db.collection("books")
        .deleteOne({ _id: new ObjectId(req.params.id) })
        .then((result) => {
            res.status(200).json(result)
        })
        .catch((error) => {
            res.status(500).json({ error: "Cannot delete Single Book" })
        })
})

app.patch("/books/:id", (req, res) => {
    const updates = req.body;
    db.collection("books")
        .updateOne({ _id: new ObjectId(req.params.id) }, { $set: updates })
        .then((doc) => {
            res.status(200).json(doc)
        })
        .catch((error) => {
            res.status(500).json({ error: "Cannot update Single Book" })
        })
})