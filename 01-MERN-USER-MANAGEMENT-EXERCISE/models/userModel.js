const {Schema,model}=require("mongoose");

const userSchema=new Schema({
    name:{type:String,required:true,trim:true},

    email:{type:String,required:true,unique:true,lowercase:true,trim:true,
        match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/,
            "Invalid email format"
        ]
    },
    
    password:{type:String,required:true,select:false},
    
    age:{type:Number,required:true,min:18},
    
    role:{type:String,required:true,trim:true,enum:["USER","ADMIN"],default:"USER"}
},{
    timestamps:true,
    versionKey:false
});

module.exports=model("User", userSchema);
