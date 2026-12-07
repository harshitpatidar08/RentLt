const express = require('express');
const cookieParser = require("cookie-parser");
const app = express();
app.use(cookieParser());

const connectDB = require('./db');
connectDB();

const PORT = 3000;

app.get('/' , (req , res ) => {
     res.json({message : 'server is running'})
});

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// IMPORT THE ROUTES

const authRoutes = require('./Routes/auth');


// USE ROUTES

app.use('/auth', authRoutes);

app.listen(PORT, () => {
    console.log(`server is listening on ${PORT}`);
});
