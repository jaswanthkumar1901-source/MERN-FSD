const express=require("express");
const userRoute=require("./routes/userRoute");
const errorMiddleware=require("./middleware/errorMiddleware");

const app=express();

app.use(express.json());
app.get('/health',(req,res) =>{
    res.status(200).json({
        status:"OK",
        message:"Server is running"
    });
});
app.use("/api/users", userRoute);

app.use((req, res, next) => {

    const error = new Error("Route not found");
    error.statusCode = 404;

    next(error);

});

app.use(errorMiddleware);

module.exports=app;
