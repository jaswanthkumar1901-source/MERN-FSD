const router = require("express").Router();
const users = require("../controller/userController");
const { protect, authorizeRoles, ownProfileOrAdmin } = require("../middleware/authMiddleware");
const adminOnly = authorizeRoles("ADMIN");

router.get("/", protect, adminOnly, users.getAllUsers);
router.get("/:id", protect, ownProfileOrAdmin, users.getAUser);
router.patch("/:id", protect, ownProfileOrAdmin, users.updateUser);
router.delete("/:id", protect, adminOnly, users.deleteUser);

module.exports = router;
