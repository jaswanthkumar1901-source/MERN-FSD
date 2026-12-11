const User=require("../models/userModel");
const bcrypt=require("bcryptjs");
const mongoose=require("mongoose");


const validatePassword=(password) => {
    const errors = [];

    if(typeof password !== "string"){
        errors.push("Password is required");
    }else{
        if(password.length<8){
            errors.push("Password must contain at least 8 characters");
        }
        if(!/[A-Z]/.test(password)){
            errors.push("Password must contain at least one uppercase letter");
        }
        if(!/[a-z]/.test(password)){
            errors.push("Password must contain at least one lowercase letter");
        }
        if(!/[^A-Za-z0-9\s]/.test(password)){
            errors.push("Password must contain at least one special character");
        }
        if (Buffer.byteLength(password, "utf8") > 72) {
            errors.push("Password must not exceed 72 bytes");
        }
    }
    if(errors.length>0){
        const error=new Error("Validation failed");
        error.statusCode = 400;
        error.errors = errors;

        throw error;
    }
};

const addUser = async (userData) => {

    validateBody(userData);

    const { name, email, password, age, role } = userData || {};

    validatePassword(password);

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
        name,
        email,
        password: hashedPassword,
        age,
        role
    });

    const result = user.toObject();

    delete result.password;

    return result;
};

const validationError = (message) => {
    const error = new Error("Validation failed");
    error.statusCode = 400;
    error.errors = [message];
    return error;
};

const validateBody = (body) => {
    if (!body || typeof body !== "object" || Array.isArray(body)) {
        throw validationError("Request body must be a JSON object");
    }
};

const validateId = (id) => {
    if (!mongoose.isObjectIdOrHexString(id)) {
        throw validationError("Invalid user ID");
    }
};

const notFound = () => {
    const error = new Error("User not found");
    error.statusCode = 404;
    return error;
};

const getAllUsers = async () => User.find();

const getAUser = async (id) => {
    validateId(id);
    const user = await User.findById(id);
    if (!user) throw notFound();
    return user;
};

const updateUser = async (id, userData) => {
    validateId(id);
    validateBody(userData);
    const fields = Object.keys(userData);
    const allowed = ["name", "email", "password", "age", "role"];
    if (!fields.length) throw validationError("At least one field is required");
    if (fields.some(field => !allowed.includes(field))) {
        throw validationError("Unsupported update field");
    }
    const updates = { ...userData };
    if (Object.prototype.hasOwnProperty.call(updates, "password")) {
        validatePassword(updates.password);
        updates.password = await bcrypt.hash(updates.password, 10);
    }
    const user = await User.findByIdAndUpdate(id, updates, { new: true, runValidators: true });
    if (!user) throw notFound();
    return user;
};

const deleteUser = async (id) => {
    validateId(id);
    const user = await User.findByIdAndDelete(id);
    if (!user) throw notFound();
};

module.exports = {addUser, getAllUsers, getAUser, updateUser, deleteUser};
