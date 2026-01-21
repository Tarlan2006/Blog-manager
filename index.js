require("dotenv").config();
const express = require("express")
const path = require("path")
const app = express();
const mongoose = require("mongoose");

const PORT = process.env.PORT || 3000;

mongoose.connect(process.env.MONGO_URI);
const db = mongoose.connection;
db.on("error", console.error.bind(console, "MongoDB connection error:"));
db.once("open", () => {
    console.log("Connected to MongoDB");
});
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
const blogRouter = require("./routes/blogRoutes");
app.use("/blogs", blogRouter);

app.use(express.static(path.join(__dirname, 'public')));


app.get("/health", (req, res) => {
    res.json({ status: "OK" });
});
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`)
})
