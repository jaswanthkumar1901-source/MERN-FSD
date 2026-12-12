const express=require("express");
const app=express();

app.use(express.json());
app.get('/health',(req,res) =>{
    res.status(200).send("Server is up and Running Healthy")
})
//app.use("/api/auth", userRoutes);

module.exports=app;