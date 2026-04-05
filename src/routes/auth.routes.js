const express = require("express");
const router = express.Router();
const { signup, signin, getProfile } = require("../controllers/auth.controller");
const authenticateToken = require("../middlewares/auth.middleware");

router.post("/signup", signup);
router.post("/signin", signin);
router.get("/profile", authenticateToken, getProfile);

module.exports = router;