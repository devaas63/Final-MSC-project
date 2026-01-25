require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const authRoutes = require("./routes/authRoutes");
const eventRoutes = require('./routes/eventRoutes');


const app = express();

// ===============================
// Middleware
// ===============================
app.use(cors());
app.use(express.json());
app.use("/api/auth", authRoutes);

// ===============================
// Routes
// ===============================
app.use('/api/events', eventRoutes);

app.get('/', (req, res) => {
  res.send('Institutional Calendar API is running');
});

// ===============================
// Database Connection & Server
// ===============================
const PORT = process.env.PORT || 5000;

const connectDB = async () => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error('MONGO_URI missing in .env file');
    }

    console.log('Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB connected successfully');

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });

  } catch (error) {
    console.error('MongoDB connection failed:', error.message);
    process.exit(1);
  }
};

connectDB();
