const express = require("express");
const router = express.Router();
const {protect} = require('../Middleware/authMiddleware');
const {
  createProduct,
  getAllProducts,
  getSingleProduct,
  updateProduct,
  deleteProduct,
} = require("../Controller/product");




router.get("/", getAllProducts);                  
router.get("/:id", getSingleProduct);             
router.post("/create",  protect ,createProduct);      
router.put("/:id",  protect, updateProduct);           
router.delete("/:id",  protect,  deleteProduct);        

module.exports = router;