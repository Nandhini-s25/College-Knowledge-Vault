const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const Material = require('../models/Material'); // Import the Material model

// Storage settings
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname);
  },
});

const upload = multer({ storage });

// Route to handle file upload
router.post('/', upload.single('file'), async (req, res) => {
  try {
    const { title, department, semester } = req.body;
    const file = req.file;

    if (!file) {
      return res.status(400).json({ error: 'File is missing' });
    }

    const material = new Material({
      name: title,
      department,
      semester,
      filePath: file.path,
    });

    await material.save();

    res.status(200).json({
      message: 'Material uploaded successfully!',
      data: material,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// Route to submit a review for a material
router.post('/:materialId/reviews', async (req, res) => {
  try {
    const { materialId } = req.params;
    const { studentName, rating, comment } = req.body;

    const material = await Material.findById(materialId);

    if (!material) {
      return res.status(404).json({ error: 'Material not found' });
    }

    const newReview = {
      studentName,
      rating,
      comment,
    };

    material.reviews.push(newReview);

    // Recalculate the average rating
    const totalRating = material.reviews.reduce((sum, review) => sum + review.rating, 0);
    material.averageRating = totalRating / material.reviews.length;

    await material.save();

    res.status(201).json({
      message: 'Review added successfully!',
      material,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// Route to get material with reviews and average rating
router.get('/:materialId', async (req, res) => {
  try {
    const { materialId } = req.params;

    const material = await Material.findById(materialId);

    if (!material) {
      return res.status(404).json({ error: 'Material not found' });
    }

    res.status(200).json(material);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

module.exports = router;
