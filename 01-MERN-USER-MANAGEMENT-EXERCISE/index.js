const dotenv=require("dotenv");
const connectDB=require("./config/db");
dotenv.config();

const PORT= process.env.PORT  || 3000

const startserver= async () =>{
    try{
        await connectDB();
        await require("./models/userModel").init();
        const app=require("./app")
        return app.listen(PORT,() =>{
            console.log(`Server is Running on the PORT ${PORT}`);
            console.log(`http://localhost:${PORT}`)
        })
    }
    catch(error){

        console.error("Server startup failed:", error.name);
        process.exit(1);
    }
}

startserver();
