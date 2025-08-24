require('dotenv').config();
const express = require('express');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const connectDB = require("./config/db"); // adjust path
connectDB();

const adminRoutes = require('./routes/admin');
// npm i express nodemon multer express-session ejs express-validator nodemailer node-fetch dotenv cookie-parser bluebird express-ejs-layouts bcrypt mongoose connect-mongo dotenv
const app = express();


app.set('view engine', 'ejs');
app.use(express.urlencoded({ extended: true }));

MONGO_URI="mongodb://localhost:27017/db";
app.use('/admin', adminRoutes);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
