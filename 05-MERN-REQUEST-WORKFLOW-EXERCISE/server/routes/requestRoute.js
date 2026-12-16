const router = require("express").Router();
const { role, protect } = require("../middleware/authMiddleware");
const {
  create,
  list,
  read,
  change,
} = require("../controller/requestController");
router.post("/", protect, role("USER"), create);
router.get("/my", protect, role("USER"), list);
router.get("/", protect, role("ADMIN"), list);
router.get("/:id", protect, read);
router.patch("/:id", protect, change("edit"));
router.patch("/:id/submit", protect, change("submit"));
router.delete("/:id", protect, change("discard"));
router.patch("/:id/cancel", protect, change("cancel"));
router.patch("/:id/status", protect, role("ADMIN"), change("decide"));
module.exports = router;
