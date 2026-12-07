const mongoose = require('mongoose');
require('dotenv').config();

const connectDB = async(req , res) => {
    try {
        console.log("MONGO_URI from env: " , process.env.MONGO_URI);
        if(!process.env.MONGO_URI) throw new Error("MONGO_URI is undefined!");
        await mongoose.connect(process.env.MONGO_URI);
        console.log("mongoDB connected Successfully");
    } catch(err) {
        console.error("mongoDB connection failed" , err.message);
        process.exit(1);
    }
};

module.exports = connectDB;