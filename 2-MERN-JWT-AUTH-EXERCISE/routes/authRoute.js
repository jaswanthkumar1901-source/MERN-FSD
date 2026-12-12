const express=require("express");

const authController=require("../controller/authController");

const router=express.Router();

router.post('/login',login);

router.post('/logout',logout);

router.post('/register',register);

