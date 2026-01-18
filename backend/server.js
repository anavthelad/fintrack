const express = require("express");
const cors = require("cors");
const path = require("path");
const { v4: uuidv4 } = require("uuid");

const app = express();
const PORT = process.env.PORT || 5000;

/* ----------- MIDDLEWARE ----------- */
app.use(cors());
app.use(express.json());

let transactions = [];

/* ----------- API ----------- */

// Get all transactions
app.get("/api/transactions", (req, res) => {
  res.json(transactions);
});

// Add new transaction
app.post("/api/transactions", (req, res) => {
  console.log("📥 Incoming POST:", req.body);

  const { description, amount, type, category } = req.body;

  if (!description || amount === undefined || !type) {
    console.log("❌ Invalid payload");
    return res.status(400).json({ error: "Description, amount, and type are required" });
  }

  const newTransaction = {
    id: uuidv4(),
    description,
    amount: Number(amount),
    type,
    category,
    date: new Date().toISOString()
  };

  transactions.push(newTransaction);
  console.log("✅ Saved:", newTransaction);

  res.status(201).json(newTransaction);
});

// Clear all transactions
app.delete("/api/transactions", (req, res) => {
  transactions = [];
  console.log("🗑️ Cleared all transactions");
  res.json({ success: true });
});

// Get summary
app.get("/api/summary", (req, res) => {
  let income = 0;
  let expense = 0;

  transactions.forEach(t => {
    if (t.type === "income") income += t.amount;
    if (t.type === "expense") expense += t.amount;
  });

  res.json({
    income,
    expense,
    balance: income - expense
  });
});

/* ----------- FRONTEND ----------- */

app.use(express.static(path.join(__dirname, "..", "frontend")));

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "..", "frontend", "index.html"));
});

/* ----------- START ----------- */

app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});
