const express = require('express');
const router = express.Router();
const {protect} = require("../Middleware/authMiddleware");

const {registerUser , loginUser} = require('../Controller/auth');

router.get("/profile", protect, (req, res) => {
  res.json({ message: "Access granted", user: req.user });
});
router.get('/register' , (req , res) => res.render('register'));
router.post('/register' , registerUser);

router.get('/login' , (req , res) => res.render('login'));
router.post('/login', loginUser);


module.exports = router;