const { placeOrder, cancelOrder, orderHistory } = require("../controllers/user.controller")

const router = require("express").Router()

router
    .post("/place-order", placeOrder)
    .post("/cancel-order", cancelOrder)
    .get("/order-history", orderHistory)
module.exports = router