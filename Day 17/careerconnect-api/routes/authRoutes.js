const router = require("express").Router();
const { register, login, profile } = require("../controllers/authController");
const { protect } = require("../middleware/authMiddleware");
const { loginLimiter } = require("../middleware/rateLimiters");

router.post("/register", register);
router.post("/login", loginLimiter, login);
router.get("/profile", protect, profile);

module.exports = router;
