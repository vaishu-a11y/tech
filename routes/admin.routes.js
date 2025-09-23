const {
    getProducts,
    createProduct,
    updateProduct,
    deleteProduct,
    allOrders,
    updateStaus
} = require("../controllers/admin.controller")

const router = require("express").Router()

router
    .get("/products", getProducts)
    .get("/orders", allOrders)
    .post("/create-product", createProduct)
    .put("/update-product/:pid", updateProduct)
    .delete("/delete-product/:pid", deleteProduct)
    .put("/update-status/:oid", updateStaus)

module.exports = router