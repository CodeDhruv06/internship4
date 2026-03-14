require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));

// MongoDB Contact Schema
const contactSchema = new mongoose.Schema({
  name:      { type: String, required: true },
  phone:     { type: String },
  email:     { type: String, required: true },
  service:   { type: String, required: true },
  message:   { type: String },
  createdAt: { type: Date, default: Date.now }
});

const Contact = mongoose.model('Contact', contactSchema);

// POST /api/contact  — save form submission
app.post('/api/contact', async (req, res) => {
  try {
    const { name, phone, email, service, message } = req.body;

    if (!name || !email || !service) {
      return res.status(400).json({ success: false, error: 'Name, email and service are required.' });
    }

    const contact = new Contact({ name, phone, email, service, message });
    await contact.save();

    res.status(201).json({ success: true, message: 'Contact saved successfully.' });
  } catch (err) {
    console.error('Error saving contact:', err);
    res.status(500).json({ success: false, error: 'Server error. Please try again.' });
  }
});

// Connect to MongoDB then start server
mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('Connected to MongoDB');
    app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
  })
  .catch(err => {
    console.error('MongoDB connection error:', err);
    process.exit(1);
  });
