const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema(
    {
        user : {
            type : mongoose.Schema.Types.ObjectId,
            ref : "User",
            required : true,
        },
        product : {
            type : mongoose.Schema.Types.ObjectId,
            ref : "Product",
            required : true,
        },
        owner : {
            type : mongoose.Schema.Types.ObjectId,
            ref : "User",
            required : true,
        },
        startDate : {
            type : Date,
            required : true,
        },
        endDate : {
            type : Date,
            required : true,
        },
        totalPrice : {
            type : Number,
            required : true,
            min : 0,
        },
        status : {
            type : String,
            enum : ["pending" , "accepted" , "rejected" , "cancelled"],
            default : "pending",
        },
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model("Booking" , bookingSchema);