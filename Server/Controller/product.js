const Product = require("../Models/product");

exports.createProduct = async (req, res) => {
  try {
    const { name, description, category, pricePerDay, images, isAvailable } = req.body;

    const product = await Product.create({
      name,
      description,
      category,
      pricePerDay,
      images,
      isAvailable,
      owner: req.user.id
    });
    res.status(201).json({ message: "product created successfully" });
  } catch (err) {
    res.status(400).json({ message: "Failed to create product" });
  }
};

exports.getAllProducts = async (req, res) => {
  try {
    const products = await Product.find({ isAvailable: true })
      .populate("owner", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({ count: products.length, products });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

exports.getSingleProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate("owner", "name email");
    if (!product)
      return res.status(404).json({ message: "product not found" });
    res.status(200).json({ product });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

exports.updateProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    if (product.owner.toString() !== req.user.id) {
      return res.status(403).json({ message: "Not authorized to update this product" });
    }

    const { name, description, category, pricePerDay, images, isAvailable } = req.body;

    const updatedProduct = await Product.findByIdAndUpdate(
      req.params.id,
      { name, description, category, pricePerDay, images, isAvailable },
      { new: true, runValidators: true }
    );

    res.status(200).json({ message: "Product updated", product: updatedProduct });
  } catch (error) {
    res.status(400).json({ message: "Failed to update product", error: error.message });
  }
};



exports.deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    // Ownership check
    if (product.owner.toString() !== req.user.id) {
      return res.status(403).json({ message: "Not authorized to delete this product" });
    }

    await product.deleteOne();
    res.status(200).json({ message: "Product deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

