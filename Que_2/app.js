const express = require('express');
const session = require('express-session');
const FileStore = require('session-file-store')(session);
const { body, validationResult } = require('express-validator');
const path = require('path');

const app = express();

// Middleware
app.use(express.urlencoded({ extended: true }));
app.set('view engine', 'ejs');
app.use(express.static('public'));

// Session Setup
app.use(session({
  store: new FileStore({
    path: './sessions',   // ensure this matches your folder path
  }),
  secret: 'secret_key123',
  resave: false,
  saveUninitialized: false
}));


const USER = {
  email: 'dhruvivavadiya@example.com',
  password: '12345'
};

// Routes
app.get('/', (req, res) => {
  res.redirect('/login');
});

app.get('/login', (req, res) => {
  res.render('login', { error: null });
});

app.post('/login', [
  body('email').isEmail().withMessage('Enter valid email'),
  body('password').notEmpty().withMessage('Password required')
], (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.render('login', { error: errors.array()[0].msg });
  }

  const { email, password } = req.body;
  if (email === USER.email && password === USER.password) {
    req.session.user = email;
    return res.redirect('/dashboard');
  } else {
    return res.render('login', { error: 'Invalid credentials' });
  }
});

app.get('/dashboard', (req, res) => {
  if (!req.session.user) {
    return res.redirect('/login');
  }
  res.render('dashboard', { user: req.session.user });
});

app.get('/logout', (req, res) => {
  req.session.destroy(() => {
    res.redirect('/login');
  });
});

// Start Server
app.listen(3000, () => {
  console.log('Server running on http://localhost:3000');
});
