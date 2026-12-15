const Booking = require("../Models/booking");
const Product = require("../Models/product");

const MS_PER_DAY = 1000 * 60 * 60 * 24;


exports.createBooking = async(req , res) => {
    try {
       const {productId , startDate , endDate} = req.body;

       if(!productId || !startDate || endDate) {
        return res.status(400).json({message : "productId , startDate , and endDate are required"});
       }

       const start = new Date(startDate);
       const end = new Date (endDate);

       if(isNaN(start.getTime() || isNaN(end.getTime()))) {
        return res.status(400).json({message : "Invalid Data Format"});
       }
       if(end <= start) {
        return res.status(400).json({message : "endDate must be after startDate"});
       }
       const product = await Product.findById(productId);
          if(!product) {
            return res.status(404).json({message : "Product not found"});
          }
          if(!product.isAvailable) {
            return res.status(400).json({message : "product is currently unavailable for rent"});
          }

          if(product.owner.toString() === req.user.id) {
             return res.status(400).json({message :"You cannot book your own product"});
          }
          const overlappingBooking = await Booking.findOne({
            product : productId,
            status : { $in : ["pending" , "accepted"]},
            startDate : {$lt : end},
            endDate : { $gt  :start},
          });
          if(overlappingBooking) {
            return res.status(409).json({
                message : "Product is already booked for the selected dates",
            });
          }

          const totalDays = Math.ceil((end - start) / MS_PER_DAY);
          const totalPrice = totalDays * product.pricePerDay;

          const booking = await Booking.create({
            user : req.user.id,
            product : product._id,
            owner : product.owner,
            startDate : start,
            endDate : end,
            totalPrice,
            status : "Pending",
          });
          res.status(201).json({
            message : "Booking request created successfully",
            totalDays,
            booking,
          });
    } catch (error) {
    res.status(500).json({ message: "Failed to create booking", error: error.message });
  }
};

exports.getMyBookings  = async(req , res) => {
    try {
        const myRentals = await Booking.find({user : req.user.id})
        .populate("product", "name category pricePerDay images")
        .populate("owner" , "name email")
        .sort({created : -1});
    
    const ownerRequests = await Booking.find({owner : req.user.id})
    .populate("product" , "name category pricePerDay images")
    .populate("user" , "name email")
    .sort({createdAt : -1});

    res.status(200).json({
         rentedByMeCount : myRentals.length,
         myRentals,
         requestsForMyProductsCount : ownerRequests.length,
         ownerRequests,
    });
 } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};