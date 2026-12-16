const router = require("express").Router();
const auth = require("../controller/authController");
const { protect } = require("../middleware/authMiddleware");
router.post("/register", auth.register);
router.post("/login", auth.login);
router.get("/me", protect, auth.me);
router.post("/logout", protect, auth.logout);
module.exports = router;
