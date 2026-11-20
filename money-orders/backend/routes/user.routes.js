const express= require('express');
const authenticateToken = require('../middlewares/auth.middleware');
const userController = require("../controllers/user.controller");
const authorizeRole = require("../middlewares/role.middleware");

const router= express.Router();

router.post("/deactivate-user", authenticateToken, authorizeRole("admin"), userController.deactivateUser);
router.get("/all-users", authenticateToken, authorizeRole("admin"), userController.getAllUsers);

module.exports = router;