const expressAsyncHandler = require("express-async-handler");
const jwt = require("jsonwebtoken")
exports.adminProtected = expressAsyncHandler(async (req, res, next) => {
    const token = req.cookies.ADMIN
    if (!token) return res.status(401).json({ message: "no cookie found" })
    jwt.verify(token, process.env.JWT_KEY, (err, decode) => {
        if (err) return res.status(401).json({ message: "invalid token" })
        req.admin = decode._id
        next()
    })
})
exports.userProtected = expressAsyncHandler(async (req, res, next) => {
    const token = req.cookies.USER
    if (!token) return res.status(401).json({ message: "no cookie found" })
    jwt.verify(token, process.env.JWT_KEY, (err, decode) => {
        if (err) return res.status(401).json({ message: "invalid token" })
        req.user = decode._id
        next()
    })
})