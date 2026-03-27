const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const Student = require("./models/Student");

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5001;

app.use(cors());
app.use(express.json());

// Connect to MongoDB
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected successfully");
  })
  .catch((error) => {
    console.error("MongoDB connection error:", error.message);
  });

// Get all students
app.get("/students", async (req, res) => {
  try {
    const students = await Student.find().sort({ createdAt: -1 });
    res.json(students);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch students" });
  }
});

// Add new student
app.post("/students", async (req, res) => {
  try {
    const { name, department, score } = req.body;

    if (!name || !department || score === undefined || score === "") {
      return res.status(400).json({ message: "All fields are required" });
    }

    const newStudent = new Student({
      name,
      department,
      score: Number(score)
    });

    const savedStudent = await newStudent.save();
    res.status(201).json(savedStudent);
  } catch (error) {
    res.status(500).json({ message: "Failed to add student" });
  }
});

// Update student
app.put("/students/:id", async (req, res) => {
  try {
    const { name, department, score } = req.body;

    if (!name || !department || score === undefined || score === "") {
      return res.status(400).json({ message: "All fields are required" });
    }

    const updatedStudent = await Student.findByIdAndUpdate(
      req.params.id,
      {
        name,
        department,
        score: Number(score)
      },
      { new: true, runValidators: true }
    );

    if (!updatedStudent) {
      return res.status(404).json({ message: "Student not found" });
    }

    res.json(updatedStudent);
  } catch (error) {
    res.status(500).json({ message: "Failed to update student" });
  }
});

// Delete one student
app.delete("/students/:id", async (req, res) => {
  try {
    const deletedStudent = await Student.findByIdAndDelete(req.params.id);

    if (!deletedStudent) {
      return res.status(404).json({ message: "Student not found" });
    }

    res.json({ message: "Student deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Failed to delete student" });
  }
});

// Delete multiple students
app.delete("/students", async (req, res) => {
  try {
    const { ids } = req.body;

    if (!Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ message: "No student IDs provided" });
    }

    await Student.deleteMany({ _id: { $in: ids } });

    res.json({ message: "Selected students deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Failed to delete selected students" });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});