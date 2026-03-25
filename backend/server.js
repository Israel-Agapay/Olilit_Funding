const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const User = require("./models/User");

const app = express();

app.use(cors());
app.use(express.json());

mongoose.connect("mongodb://AdminOlilit:admin123@ac-i6anwzn-shard-00-00.epuuzsz.mongodb.net:27017,ac-i6anwzn-shard-00-01.epuuzsz.mongodb.net:27017,ac-i6anwzn-shard-00-02.epuuzsz.mongodb.net:27017/?ssl=true&replicaSet=atlas-4d2thm-shard-0&authSource=admin&appName=Cluster0")
  .then(() => console.log("MongoDB connected"))
  .catch(err => console.log(err));

// TEST ROUTE
app.get("/", (req, res) => {
  res.send("API working");
});


// STEP 5: CREATE USER (DITO MO ILALAGAY)
app.get("/create-user", async (req, res) => {
  const hashed = await bcrypt.hash("admin123", 10);

  await User.create({
    email: "admin@olilit.com",
    password: hashed,
  });

  res.send("User created");
});


// LOGIN API
app.post("/api/login", async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });

  if (!user) {
    return res.status(400).json({ message: "User not found" });
  }

  const isMatch = await bcrypt.compare(password, user.password);

  if (!isMatch) {
    return res.status(400).json({ message: "Wrong password" });
  }

  const token = jwt.sign({ id: user._id }, "secret");

  res.json({ token, user });
});


app.listen(5000, () => {
  console.log("Server running on 5000");
});

app.post("/login", async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(400).json({ message: "User not found" });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({ message: "Invalid password" });
    }

    res.json({ message: "Login successful", user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.post("/change-password", async (req, res) => {
  const { email, oldPassword, newPassword } = req.body;

  try {
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(400).json({ message: "User not found" });
    }

    const isMatch = await bcrypt.compare(oldPassword, user.password);

    if (!isMatch) {
      return res.status(400).json({ message: "Old password incorrect" });
    }

    const hashed = await bcrypt.hash(newPassword, 10);

    user.password = hashed;
    await user.save();

    res.json({ message: "Password updated successfully" });
  } catch (err) {
    res.status(500).json({ message: "Error updating password" });
  }
});

app.put("/update-email", async (req, res) => {
  try {
    const { oldEmail, newEmail } = req.body;

    const user = await User.findOne({ email: oldEmail });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    user.email = newEmail;
    await user.save();

    res.json({ message: "Email updated successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});