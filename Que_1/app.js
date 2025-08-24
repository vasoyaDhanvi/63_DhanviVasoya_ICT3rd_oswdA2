const express = require('express');
const path = require('path');
const multer = require('multer');
const { body, validationResult } = require('express-validator');
const app = express();

// Middlewares
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));
app.set('view engine', 'ejs');

// Multer Storage
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'public/uploads/');
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ storage: storage });

// Routes
app.get('/', (req, res) => {
  res.render('form', { errors: {}, old: {} });
});

app.post('/register', 
  upload.fields([
    { name: 'profile', maxCount: 1 },
    { name: 'pics', maxCount: 5 }
  ]),
  [
    body('username').notEmpty().withMessage('Username is required'),
    body('email').isEmail().withMessage('Valid email required'),
    body('password').isLength({ min: 5 }).withMessage('Password must be at least 5 chars'),
    body('confirm_password').custom((value, { req }) => {
      if (value !== req.body.password) {
        throw new Error('Passwords do not match');
      }
      return true;
    }),
    body('gender').notEmpty().withMessage('Gender is required'),
    body('hobbies').isArray().withMessage('Select at least one hobby')
  ],
  (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.render('form', { errors: errors.mapped(), old: req.body });
    }

    const profile = req.files['profile'] ? req.files['profile'][0].filename : '';
    const otherPics = req.files['pics'] ? req.files['pics'].map(file => file.filename) : [];

    const userData = {
      ...req.body,
      profile,
      otherPics
    };

    res.render('result', { data: userData });
  }
);

// File Download Route
app.get('/download/:filename', (req, res) => {
  const filePath = path.join(__dirname, 'public', 'uploads', req.params.filename);
  res.download(filePath);
});

// Start Server
app.listen(3000, () => {
  console.log('Server running on http://localhost:3000');
});
