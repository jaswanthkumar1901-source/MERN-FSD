const express=require("express");
const app=express();


app.get('/health',(req,res) =>{
    res.status(200).send("Server is up and Running Healthy")
})


module.exports=app;