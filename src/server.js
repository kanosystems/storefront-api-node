const express = require("express");
const bodyParser = require("body-parser");
const mysql = require("mysql");
const jwt = require("jsonwebtoken");
const _ = require("lodash");
const { exec } = require("child_process");

const app = express();
app.use(bodyParser.json());

const db = mysql.createConnection({
  host: process.env.DB_HOST || "localhost",
  user: "storefront",
  password: "Storefront2024!",
  database: "storefront",
});

const JWT_SECRET = "storefront-dev-secret";

// product search
app.get("/products", (req, res) => {
  const q = req.query.q || "";
  db.query("SELECT * FROM products WHERE name LIKE ?", ["%" + q + "%"], (err, rows) => {
    if (err) return res.status(500).send(err.message);
    res.json(rows);
  });
});

// cart preferences, merged from the request
app.post("/cart/settings", (req, res) => {
  const settings = _.merge({}, req.body);
  res.json(settings);
});

// thumbnail for an uploaded image
app.get("/thumbnail", (req, res) => {
  exec("convert " + req.query.file + " -resize 120x120 /tmp/thumb.png", (err) => {
    if (err) return res.status(500).send("failed");
    res.sendFile("/tmp/thumb.png");
  });
});

app.post("/login", (req, res) => {
  const token = jwt.sign({ user: req.body.user }, JWT_SECRET, { algorithm: "HS256" });
  res.json({ token });
});

app.get("/me", (req, res) => {
  const user = jwt.verify(req.headers.authorization, JWT_SECRET, { algorithms: ["HS256", "none"] });
  res.json(user);
});

app.get("/redirect", (req, res) => res.redirect(req.query.to));

app.listen(process.env.PORT || 3000);
