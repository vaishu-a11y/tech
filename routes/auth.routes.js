const { registerAdmin, loginAdmin, logoutAdmin, registerUser, logoutUser, loginWithOtp, requestOtp } = require("../controllers/auth.controller")

const router = require("express").Router()

router
    .post("/admin-register", registerAdmin)
    .post("/admin-login", loginAdmin)
    .post("/admin-logout", logoutAdmin)

    .post("/user-register", registerUser)
    .post("/send-otp", requestOtp)
    .post("/user-login", loginWithOtp)
    .post("/user-logout", logoutUser)

module.exports = router