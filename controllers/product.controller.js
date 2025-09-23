const expressAsyncHandler = require("express-async-handler")
const Product = require("../models/Product")

const getProduct = expressAsyncHandler(async (req, res) => {
    const result = await Product.find()
    res.json({ message: "product fetch success", result })
})


const getSingleProduct = expressAsyncHandler(async (req, res) => {
    const { pid } = req.params;
    const product = await Product.findById(pid);
    if (!product) {
        return res.status(404).json({ message: "Product not found" });
    }
    res.json({ message: "single product fetch success", product });
});

module.exports = { getProduct, getSingleProduct }