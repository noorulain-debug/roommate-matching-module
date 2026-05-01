const express = require('express');
const app = express();
const axios = require("axios");

app.use(express.json());

// MongoDB database Connection
const mongoose= require('mongoose');

mongoose.connect('mongodb://127.0.0.1:27017/roommate-matching')
.then(() => console.log('MongoDB connected'))
.catch(err=> console.log('MongoDB connection error:', err));

// User schema for MongoDB
const userSchema = new mongoose.Schema({
    name: String,
    email: String,
    budget: Number,
    location: String,
    gender: String,
    preference: String,
// 🧠 Psychological data
    smoking: Number,
    sleep: Number,
    cleanliness: Number,
    noise: Number,
    social: Number,
    routine: Number,
    guests: Number,
    food: Number
});
const User = mongoose.model('User', userSchema);
    // 🔹 MATCH USING AI
app.get('/match/:id', async (req, res) => {
    try {
        const user = await User.findById(req.params.id).lean();

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        const candidatesRaw = await User.find({ _id: { $ne: user._id } }).lean();

        const cleanUser = {
            id: user._id.toString(),
            ...user
        };

        const candidates = candidatesRaw.map(c => ({
            id: c._id.toString(),
            ...c
        }));

        const response = await axios.post("http://localhost:8000/match", {
            user: cleanUser,
            candidates: candidates
        });

        res.json(response.data);

    } catch (error) {
        res.status(500).json({
            message: "AI service failed",
            error: error.message
        });
    }
});

// 🔹 CREATE USER WITH PSYCHOLOGICAL TEST
app.post('/users', async (req, res) => {
    try {
        const newUser = new User(req.body);
        await newUser.save();
        res.status(201).json(newUser);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 🔹 GET ALL USERS
app.get('/users', async (req, res) => {
    const users=await User.find();
    res.json(users);
});

// 🔹 GET SINGLE USER
app.get('/users/:id', async (req, res) => {
    const user = await User.findById(req.params.id);

    if (!user) {
        return res.status(404).json({ message: "User not found" });
    }

    res.json(user);
});

// 🔹 UPDATE USER
app.put('/users/:id', async (req, res) => {
   const user = await User.findByIdAndUpdate(
    req.params.id, req.body, { new: true });
   res.json(user);
});

// 🔹 DELETE USER
app.delete('/users/:id', async (req, res) => {
    await User.findByIdAndDelete (req.params.id);
    res.json({ message: "User deleted successfully" });
});

// 🔹 START SERVER
app.listen(3000, () => {
    console.log("Server running at http://localhost:3000");
});
