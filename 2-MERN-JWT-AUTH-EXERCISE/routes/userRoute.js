const express=require("express");

const userController = require("../controller/userController");

const router=express.Router();

router.post("/me",userController.currentUser);

router.get("/",userController.getAllUsers);

router.get("/:id",userController.getAUser);

router.patch("/:id",userController.updateUser);

router.delete("/:id",userController.deleteUser);

module.exports= router;