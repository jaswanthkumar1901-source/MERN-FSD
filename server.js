const dotenv=require("dotenv");
const connectDB=require("./config/db");
dotenv.config();

const PORT= process.env.PORT  || 3000
const startserver= async () =>{
    try{
        await connectDB();
        const app=require("./app")
        return app.listen(PORT,() =>{
            console.log(`Server is Running on the PORT ${PORT}`);
            console.log(`http://localhost:${PORT}`)
        })
    }
    catch(error){

        console.log(`Error message : ${error.message}`)
    }
}

startserver();
