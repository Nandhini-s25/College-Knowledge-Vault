const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 5000;

// --- CORS: Allow frontend to connect ---
app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true
}));
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ======= MongoDB Setup =======
mongoose.connect('mongodb://127.0.0.1:27017/collegevault', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});
const db = mongoose.connection;
db.on('error', console.error.bind(console, 'MongoDB error:'));
db.once('open', () => console.log('✅ MongoDB connected'));

// ======= Schemas =======
const userSchema = new mongoose.Schema({
  email: String,
  password: String,
  role: String, // student or faculty
});

const materialSchema = new mongoose.Schema({
  title: String,
  subject: String,
  branch: String,
  department: String,
  semester: String,
  filename: String,
  filePath: String,
  downloadCount: { type: Number, default: 0 },
  ratings: [{
    userEmail: String,
    rating: { type: Number, min: 1, max: 5 },
    review: String,
    timestamp: { type: Date, default: Date.now }
  }],
  averageRating: { type: Number, default: 0 }
});

const commentSchema = new mongoose.Schema({
  materialId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Material',
    required: true,
  },
  userEmail: { type: String, required: true },
  comment: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
});

const User = mongoose.model('User', userSchema);
const Material = mongoose.model('Material', materialSchema);
const Comment = mongoose.model('Comment', commentSchema);

// ======= Multer Setup =======
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/');
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + '-' + file.originalname);
  }
});
const upload = multer({ storage });

// ======= Routes =======

// Register
app.post('/register', async (req, res) => {
  const { email, password, role } = req.body;
  try {
    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ message: 'User already exists' });

    const user = new User({ email, password, role });
    await user.save();
    res.status(201).json({ message: 'Registered successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Registration failed' });
  }
});

// Login
app.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email, password });
  if (!user) return res.status(400).json({ message: 'Invalid credentials' });

  res.json({ message: 'Login success', user });
});

// Upload
app.post('/upload', upload.single('file'), async (req, res) => {
  try {
    const { title, subject, branch, department, semester } = req.body;
    const newMaterial = new Material({
      title,
      subject,
      branch,
      department,
      semester,
      filename: req.file.filename,
      filePath: req.file.path
    });
    await newMaterial.save();
    res.status(201).json({ message: 'Upload successful!' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to upload file.' });
  }
});

// Get all materials
app.get('/materials', async (req, res) => {
  try {
    const materials = await Material.find();
    res.json(materials);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching materials' });
  }
});

// Download material by ID (for frontend)
app.post('/api/materials/:id/download', async (req, res) => {
  try {
    const material = await Material.findById(req.params.id);
    if (!material) return res.status(404).json({ message: 'Material not found' });

    const filePath = path.join(__dirname, 'uploads', material.filename);
    if (!fs.existsSync(filePath)) return res.status(404).json({ message: 'File not found' });

    material.downloadCount += 1;
    await material.save();

    res.download(filePath, material.filename, (err) => {
      if (err) {
        console.error('Error sending file:', err);
      }
    });
  } catch (error) {
    console.error('Error handling download:', error);
    res.status(500).json({ message: 'Error handling download' });
  }
});

// Add Comment to Material
app.post('/materials/:materialId/comments', async (req, res) => {
  const { materialId } = req.params;
  const { comment, userEmail } = req.body;

  try {
    const material = await Material.findById(materialId);
    if (!material) return res.status(404).json({ message: 'Material not found' });

    const newComment = new Comment({ materialId, userEmail, comment });
    await newComment.save();

    res.status(201).json({ message: 'Comment added successfully', comment: newComment });
  } catch (error) {
    console.error('Error adding comment:', error);
    res.status(500).json({ message: 'Error adding comment', error });
  }
});

// Get comments for a material
app.get('/materials/:materialId/comments', async (req, res) => {
  try {
    const comments = await Comment.find({ materialId: req.params.materialId })
      .sort({ timestamp: -1 });
    res.json(comments);
  } catch (error) {
    console.error('Error fetching comments:', error);
    res.status(500).json({ message: 'Error fetching comments' });
  }
});

// Add a test route for ratings
app.post('/test-rating', async (req, res) => {
  try {
    console.log('Test rating route hit:', req.body);
    res.status(200).json({ message: 'Test rating route working' });
  } catch (error) {
    console.error('Error in test rating route:', error);
    res.status(500).json({ message: 'Error in test rating route' });
  }
});

// Get ratings for a material
app.get('/materials/:materialId/rate', async (req, res) => {
  try {
    const material = await Material.findById(req.params.materialId);
    if (!material) {
      return res.status(404).json({ message: 'Material not found' });
    }
    res.json({
      ratings: material.ratings,
      averageRating: material.averageRating
    });
  } catch (error) {
    console.error('Error fetching ratings:', error);
    res.status(500).json({ message: 'Error fetching ratings' });
  }
});

// Add or update a rating for a material
app.post('/materials/:materialId/rate', async (req, res) => {
  try {
    const { userEmail, rating, review } = req.body;
    
    if (!userEmail || !rating || rating < 1 || rating > 5) {
      return res.status(400).json({ message: 'Invalid rating data' });
    }

    const material = await Material.findById(req.params.materialId);
    if (!material) {
      return res.status(404).json({ message: 'Material not found' });
    }

    // Check if user has already rated
    const existingRatingIndex = material.ratings.findIndex(r => r.userEmail === userEmail);
    
    if (existingRatingIndex !== -1) {
      // Update existing rating
      material.ratings[existingRatingIndex].rating = rating;
      material.ratings[existingRatingIndex].review = review || '';
      material.ratings[existingRatingIndex].timestamp = new Date();
    } else {
      // Add new rating
      material.ratings.push({
        userEmail,
        rating,
        review: review || '',
        timestamp: new Date()
      });
    }

    // Calculate new average rating
    const totalRatings = material.ratings.reduce((sum, r) => sum + r.rating, 0);
    material.averageRating = totalRatings / material.ratings.length;

    await material.save();
    res.json({
      message: 'Rating saved successfully',
      averageRating: material.averageRating
    });
  } catch (error) {
    console.error('Error saving rating:', error);
    res.status(500).json({ message: 'Error saving rating' });
  }
});

// ======= Start Server =======
app.listen(PORT, () => console.log(`✅ Server running at http://localhost:${PORT}`));
