const {schema,model}=require("mongoose");

const userSchema=new schema({
    name:{type:String,required:true,trim:true},
    email:{type:String,required:true,unique:true,lowercase:true},
    password:{type:String,required:true,min:8,max:32},
    age:{type:Number,required:true,min:18},
    role:{type:String,required:true,trim:true,enum:["MANAGER","STAFF"],default:"STAFF"}
});

module.exports=userSchema;