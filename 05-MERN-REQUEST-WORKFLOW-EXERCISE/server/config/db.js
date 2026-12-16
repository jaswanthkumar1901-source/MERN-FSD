const mongoose = require("mongoose");
module.exports = async function connect() {
  if (!process.env.MONGO_URI) throw Error("Missing database URI");
  await mongoose.connect(process.env.MONGO_URI, {
    dbName: "mern_fsd_request_workflow",
  });
  await require("../model/userSchema").init();
};
