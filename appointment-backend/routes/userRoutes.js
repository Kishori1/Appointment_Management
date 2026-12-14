const express = require("express");
const verifyToken = require("../middleware/verifyToken");
const { validateProfileUpdate } = require("../validators/validateRequest");
const { getUserProfile, updateUserProfile } = require("../controllers/userController");

const router = express.Router();

router.use(verifyToken);

router.get("/profile", getUserProfile);
router.put("/profile", validateProfileUpdate, updateUserProfile);

module.exports = router;
