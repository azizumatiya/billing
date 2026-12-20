const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('Connected to MongoDB'))
.catch((err) => console.error('MongoDB connection error:', err));

// Invoice Schema
const invoiceSchema = new mongoose.Schema({
  number: String,
  date: String,
  name: String,
  address: String,
  city: String,
  nameNumber: String,
  nameDate: String,
  npn: String,
  items: [{
    description: String,
    rate: Number,
    amount: Number,
  }],
  total: Number,
  amountPaid: Number,
  payments: [{
    date: String,
    amount: Number,
    method: String,
  }],
  amountInWords: String,
  numberValue: String,
  invoiceDateObj: Date,
}, { timestamps: true });

const Invoice = mongoose.model('Invoice', invoiceSchema);

// API Routes
// Get all invoices
app.get('/api/invoices', async (req, res) => {
  try {
    const invoices = await Invoice.find();
    res.json(invoices);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get invoice by ID
app.get('/api/invoices/:id', async (req, res) => {
  try {
    const invoice = await Invoice.findById(req.params.id);
    if (!invoice) return res.status(404).json({ error: 'Invoice not found' });
    res.json(invoice);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create new invoice
app.post('/api/invoices', async (req, res) => {
  try {
    const invoice = new Invoice(req.body);
    await invoice.save();
    res.status(201).json(invoice);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Update invoice
app.put('/api/invoices/:id', async (req, res) => {
  try {
    const invoice = await Invoice.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!invoice) return res.status(404).json({ error: 'Invoice not found' });
    res.json(invoice);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Delete invoice
app.delete('/api/invoices/:id', async (req, res) => {
  try {
    const invoice = await Invoice.findByIdAndDelete(req.params.id);
    if (!invoice) return res.status(404).json({ error: 'Invoice not found' });
    res.json({ message: 'Invoice deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Search invoices by name
app.get('/api/invoices/search/name/:term', async (req, res) => {
  try {
    const term = req.params.term.toLowerCase();
    const invoices = await Invoice.find({ name: { $regex: term, $options: 'i' } });
    res.json(invoices);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Search invoices by address
app.get('/api/invoices/search/address/:term', async (req, res) => {
  try {
    const term = req.params.term.toLowerCase();
    const invoices = await Invoice.find({ address: { $regex: term, $options: 'i' } });
    res.json(invoices);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));