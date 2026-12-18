const Booking = require("../Models/booking");
const Product = require("../Models/product");

const MS_PER_DAY = 1000 * 60 * 60 * 24;


exports.createBooking = async (req, res) => {
  try {
    const { productId, startDate, endDate } = req.body;

    if (!productId || !startDate || endDate) {
      return res.status(400).json({ message: "productId , startDate , and endDate are required" });
    }

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (isNaN(start.getTime() || isNaN(end.getTime()))) {
      return res.status(400).json({ message: "Invalid Data Format" });
    }
    if (end <= start) {
      return res.status(400).json({ message: "endDate must be after startDate" });
    }
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }
    if (!product.isAvailable) {
      return res.status(400).json({ message: "product is currently unavailable for rent" });
    }

    if (product.owner.toString() === req.user.id) {
      return res.status(400).json({ message: "You cannot book your own product" });
    }
    const overlappingBooking = await Booking.findOne({
      product: productId,
      status: { $in: ["pending", "accepted"] },
      startDate: { $lt: end },
      endDate: { $gt: start },
    });
    if (overlappingBooking) {
      return res.status(409).json({
        message: "Product is already booked for the selected dates",
      });
    }

    const totalDays = Math.ceil((end - start) / MS_PER_DAY);
    const totalPrice = totalDays * product.pricePerDay;

    const booking = await Booking.create({
      user: req.user.id,
      product: product._id,
      owner: product.owner,
      startDate: start,
      endDate: end,
      totalPrice,
      status: "Pending",
    });
    res.status(201).json({
      message: "Booking request created successfully",
      totalDays,
      booking,
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to create booking", error: error.message });
  }
};

exports.getMyBookings = async (req, res) => {
  try {
    const myRentals = await Booking.find({ user: req.user.id })
      .populate("product", "name category pricePerDay images")
      .populate("owner", "name email")
      .sort({ created: -1 });

    const ownerRequests = await Booking.find({ owner: req.user.id })
      .populate("product", "name category pricePerDay images")
      .populate("user", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      rentedByMeCount: myRentals.length,
      myRentals,
      requestsForMyProductsCount: ownerRequests.length,
      ownerRequests,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

exports.getBookingDetails = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate("product", "name description category pricePerDay images")
      .populate("user", "name email")
      .populate("owner", "name email");

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    const isRenter = booking.user._id.toString() == req.user.id;
    const isOwner = booking.owner._id.toString() == req.params.id;

    if (!isRenter && !isOwner) {
      return res.status(403).json({ message: "not authorized to view this booking" });
    }
    res.status(200).json({ booking });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

exports.cancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    if (booking.user.toString() != req.user.id) {
      return res.status(403).json({ message: "only the renter can cancel this booking" });
    }
    if (booking.status === "cancelled" || booking.status === "rejected") {
      return res.status(400).json({ message: `cannot cancel a booking that is already ${booking.status}` });
    }
    booking.status = "cancelled",
      await booking.save();
    res.status(200).json({ message: "Booking cancelled successfully", booking });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

exports.respondToBooking = async(req , res) => {
  try {
    const { status} = req.body;

    if(!["accepted" , "rejected"].includes(status)) {
      return res.status(400).json({message : "Status must be either 'accepted' or 'rejected'"});
    }
    const booking = await Booking.findById(req.params.id);

    if(!booking) {
      return res.status(404).json({message : "Booking not found"});
    }
    if(booking.owner.toString() != req.user.id) {
      return res.status(403).json({message : "Only the product owner can accept or reject this request"});
    }
    if(booking.status !== "pending") {
    return res.status(400).json({ message: `Cannot modify a booking that is already ${booking.status}` });
    }

    booking.status = status;
    await booking.save();

    res.status(200).json({ message: `Booking ${status}`, booking });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};