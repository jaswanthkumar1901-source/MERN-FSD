const dotenv=require("dotenv");
const connectDB=require("./config/db")
dotenv.config();

const PORT =process.env.PORT || 3000

const startserver=  async() =>{
    try{
        await connectDB();
        const app=require("./app");

        return app.listen(PORT, () => {
            console.log(`Server is running on the Port ${PORT}`);
            console.log(`http://localhost:${PORT}`)
        })
    }
    catch(error){
        console.error(error.message);
        process.exit(1);
    }
}

startserver();