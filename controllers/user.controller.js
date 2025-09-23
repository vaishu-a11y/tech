const expressAsyncHandler = require("express-async-handler")
const Order = require("../models/Order")
const Product = require("../models/Product")

const placeOrder = expressAsyncHandler(async (req, res) => {
    await Order.create({ ...req.body, user: req.user })
    res.json({ message: "order place suuccess" })
})
const cancelOrder = expressAsyncHandler((req, res) => {
    res.json({ message: "order cancel suuccess" })
})
const orderHistory = expressAsyncHandler(async (req, res) => {
    const result = await Order.find({ user: req.user }).populate("products.product").lean();
    const x = result.map(item => {
        return item.products.map(pro => {
            return {
                status: item.status,
                paymentMode: item.paymentMode,
                ...pro.product,
                qty: pro.qty,
                _id: item._id,
                varients: pro.product.varients[pro.varientIndex]
            }
        })
    }).flat()


    res.json({ message: "order history fetch suuccess", result: x })
})

module.exports = { placeOrder, cancelOrder, orderHistory }