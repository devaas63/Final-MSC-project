const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true,
  },
  password: {
    type: String, // hashed
    default: null, // null until first login
  },
  role: {
    type: String,
    enum: ["admin", "user"],
    required: true,
  },
  firstLogin: {
    type: Boolean,
    default: true,
  },
});

module.exports = mongoose.model("User", userSchema);
