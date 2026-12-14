const jwt = require("jsonwebtoken");

const protect = (req , res , next)=> {
    
    const token = req.cookies?.token;

    if(!token && req.headers.authorization?.startsWith("Bearer")) {
        token = req.headers.authorization.split(" ")[1];
    }

    if(!token) {
        return res.status(401).json({message :"Not authorized "});
    }

    try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // contains { id, email, iat, exp }
    next();
  } catch (error) {
    console.log("JWT Error" ,error.message);
    return res.status(401).json({ message: "Not authorized, invalid or expired token" });
  }
};

module.exports = {protect}; 