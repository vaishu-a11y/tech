const Admin = require("../models/Admin")
const bcrypt = require("bcryptjs")
const jwt = require("jsonwebtoken")
const expressAsyncHandler = require("express-async-handler")
const User = require("../models/User")
const registerAdmin = expressAsyncHandler(async (req, res) => {
    const hash = await bcrypt.hash(req.body.password, 10)
    await Admin.create({ ...req.body, password: hash })
    res.json({ message: "admin register success" })
})
const loginAdmin = expressAsyncHandler(async (req, res) => {

    const { email, password } = req.body
    const result = await Admin.findOne({ email })

    if (!result) {
        return res.status(401).json({ message: "invalid credentials email" })
    }

    const verify = await bcrypt.compare(password, result.password)
    if (!verify) {
        return res.status(401).json({ message: "invalid credentials password" })
    }
    const token = jwt.sign({ _id: result._id }, process.env.JWT_KEY, { expiresIn: "1d" })
    res.cookie("ADMIN", token, { maxAge: 1000 * 60 * 60 * 24, secure: false, httpOnly: true })
    res.json({
        message: "admin login success", result: {
            _id: result._id,
            name: result.name,
            email: result.email,
        }
    })
})
const logoutAdmin = expressAsyncHandler((req, res) => {
    res.clearCookie("ADMIN")
    res.json({ message: "admin logout success" })
})

const registerUser = async (req, res) => {
    try {
        console.log("Request body:", req.body); // ✅ debug

        const { name, email, address, mobile } = req.body;

        if (!name || !email || !address || !mobile) {
            return res.status(400).json({ message: "Name, Email and Address are required" });
        }

        const existingUser = await User.findOne({ email });
        console.log("Existing user found:", existingUser); // ✅ debug

        if (existingUser) {
            return res.status(400).json({ message: "User already registered" });
        }

        const newUser = await User.create({ name, email, address, mobile });
        res.status(201).json({ message: "User registered successfully", user: newUser });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Error registering user", error: error.message });
    }
};


// ✅ Step 1: Send OTP
const requestOtp = expressAsyncHandler(async (req, res) => {
    const { email } = req.body;
    if (!email) {
        res.status(400);
        throw new Error("Email is required");
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    let user = await User.findOne({ email });
    if (!user) {
        res.status(404);
        throw new Error("User not found, please register first");
    }

    user.otp = otp;
    user.otpSendOn = new Date();
    await user.save();

    // await sendEmail(email, "Your OTP Code", Your OTP is ${ otp });
    res.json({ message: "OTP sent to email" });
});

// ✅ Step 2: Verify OTP & Login
const loginWithOtp = expressAsyncHandler(async (req, res) => {
    const { email, otp } = req.body;
    if (!email || !otp) {
        res.status(400);
        throw new Error("Email and OTP required");
    }

    const user = await User.findOne({ email });
    if (!user) {
        res.status(400);
        throw new Error("User not found");
    }

    const isExpired = new Date() - new Date(user.otpSendOn) > 5 * 60 * 1000;
    if (isExpired) {
        res.status(400);
        throw new Error("OTP expired");
    }

    if (user.otp !== otp) {
        res.status(400);
        throw new Error("Invalid OTP");
    }

    user.otp = null;
    user.otpSendOn = null;
    await user.save();

    const token = jwt.sign(
        { _id: user._id, email: user.email },
        process.env.JWT_KEY,
        { expiresIn: "1h" }
    );
    res.cookie("USER", token, {
        maxAge: 1000 * 60 * 60 * 24,
        secure: process.env.NODE_ENVIRMENT === "production",
        httpOnly: true
    })
    res.json({ message: "Login successful", user });
})

// ✅ Logout
const logoutUser = expressAsyncHandler((req, res) => {
    res.clearCookie("USER")
    res.json({ message: "user logout success" })
})

module.exports = {
    registerAdmin,
    loginAdmin,
    logoutAdmin,
    registerUser,
    requestOtp,
    loginWithOtp,
    logoutUser
}