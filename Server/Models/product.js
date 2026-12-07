const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
    {
        name : {
            type : String,
            required : true,
            trim : true,
        },
        description : {
            type : String,
            required : true,
        },
        category : {
            type : String,
            required : true,
            trim : true,
        },
        pricePerDay : {
            type : Number,
            required : true,
            min : 0
        },
        image : {
            type : [String],
            default : [],
        },
        owner : {
            type : mongoose.Schema.Types.ObjectId,
            ref : "User",
            required : true,
        },
        isAvailable : {
            type : Boolean,
            default : true,
        },
    },
     {timeStamps : true},
);

module.exports = mongoose.model("Product" , productSchema);