const expressAsyncHandler = require("express-async-handler");
const Product = require("../models/Product");
const productUpload = require("../utils/upload");
const cloud = require("../utils/cloud");

const path = require("path");
const Order = require("../models/Order");

exports.getProducts = expressAsyncHandler(async (req, res) => {
    const result = await Product.find()
    res.json({ message: "product fetch success", result })
})
exports.createProduct = expressAsyncHandler(async (req, res) => {
    productUpload(req, res, async err => {
        if (err) {
            console.log(err)
            return res.status(400).json({ message: "unable to upload" })
        }
        const image = []
        for (const item of req.files) {
            const { secure_url } = await cloud.uploader.upload(item.path)
            image.push(secure_url)
        }
        await Product.create({ ...req.body, varients: JSON.parse(req.body.varients), image })
        res.json({ message: "product create success" })
    })
})
exports.updateProduct = expressAsyncHandler(async (req, res) => {
    productUpload(req, res, async err => {
        if (err) {
            console.log(err)
            return res.status(400).json({ message: "unable to upload" })
        }
        //      👇 expecting array from frontend
        const { remove } = req.body

        const { pid } = req.params
        const result = await Product.findById(pid)
        const img = result.image.filter(item => !remove.includes(item))

        // remove images
        const p = []
        for (const item of JSON.parse(remove)) {
            const name = path.basename(item).split(".")[0]
            p.push(cloud.uploader.destroy(name))
        }
        await Promise.all(p)
        // upload
        const image = []
        for (const item of req.files) {
            const { secure_url } = await cloud.uploader.upload(item.path)
            image.push(secure_url)
        }
        const allImages = img.concat(image)
        await Product.findByIdAndUpdate(pid, { ...req.body, image: allImages })
        res.json({ message: "product update success" })
        // 1 new image add
        // 2 remove image
        // 3 add new image and remove old image 
    })
})
exports.deleteProduct = expressAsyncHandler(async (req, res) => {
    const { pid } = req.params
    const result = await Product.findById(pid)

    const p = []
    for (const item of result.image) {
        const name = path.basename(item).split(".")[0]
        p.push(cloud.uploader.destroy(name))
    }
    await Promise.all(p)
    await Product.findByIdAndDelete(pid)

    res.json({ message: "product delete success" })
})
exports.allOrders = expressAsyncHandler(async (req, res) => {
    const result = await Order
        .find()
        .populate("user", "-otp -otpSendOn -__v")
        .populate("products.product", "-createdAt -updatedAt -__v")
        .lean();
    const x = result.map(item => {
        return item.products.map(pro => {
            return {
                user: item.user,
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
exports.updateStaus = expressAsyncHandler(async (req, res) => {
    const { oid } = req.params
    await Order.findByIdAndUpdate(oid, { status: req.body.status })
    res.json({ message: "order status changed suuccess" })
})


