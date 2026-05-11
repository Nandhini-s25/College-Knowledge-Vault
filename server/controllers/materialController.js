const Material = require("../models/Material");
const path = require("path");
const fs = require("fs");

// Upload material
exports.uploadMaterial = async (req, res) => {
  try {
    const { title, department, semester } = req.body;
    const file = req.files?.file;

    if (!file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    const uploadPath = path.join(__dirname, "../uploads", Date.now() + '-' + file.name);
    await file.mv(uploadPath);

    const material = new Material({
      name: title,         // Notice: use 'name' not 'title' now
      department,
      semester,
      filePath: uploadPath,
    });

    await material.save();
    res.status(201).json({ message: "Material uploaded successfully", material });
  } catch (error) {
    console.error("Upload Error:", error.message);
    res.status(500).json({ error: "Server Error" });
  }
};

// Add a review
exports.addReview = async (req, res) => {
  try {
    const { materialId } = req.params;
    const { studentName, rating, comment } = req.body;

    const material = await Material.findById(materialId);

    if (!material) {
      return res.status(404).json({ error: "Material not found" });
    }

    const newReview = {
      studentName,
      rating,
      comment,
    };

    material.reviews.push(newReview);

    // Recalculate average rating
    const totalRating = material.reviews.reduce((sum, review) => sum + review.rating, 0);
    material.averageRating = totalRating / material.reviews.length;

    await material.save();

    res.status(201).json({ message: "Review added successfully", material });
  } catch (error) {
    console.error("Review Error:", error.message);
    res.status(500).json({ error: "Server Error" });
  }
};

// Get material with reviews
exports.getMaterialDetails = async (req, res) => {
  try {
    const { materialId } = req.params;

    const material = await Material.findById(materialId);

    if (!material) {
      return res.status(404).json({ error: "Material not found" });
    }

    res.status(200).json(material);
  } catch (error) {
    console.error("Fetch Material Error:", error.message);
    res.status(500).json({ error: "Server Error" });
  }
};
