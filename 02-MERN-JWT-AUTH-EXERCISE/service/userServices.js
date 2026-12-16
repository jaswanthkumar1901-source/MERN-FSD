const User = require("../model/userSchema");

function getAllUsers() {
    return User.find();
}

async function getAUser(id) {
    const user = await User.findById(id);
    if (!user) throw { status: 404, message: "User not found" };
    return user;
}

async function updateUser(id, role, body = {}) {
    if (role !== "ADMIN" && Object.hasOwn(body, "role")) {
        throw { status: 403, message: "Only ADMIN can change a role" };
    }

    const fields = ["name", "email", "age", "password", "role"]
        .filter(field => Object.hasOwn(body, field));
    if (!fields.length) throw { status: 400, message: "No fields provided to update" };

    const user = await getAUser(id);
    for (const field of fields) user[field] = body[field];
    return user.save();
}

async function deleteUser(id) {
    const user = await User.findByIdAndDelete(id);
    if (!user) throw { status: 404, message: "User not found" };
}

module.exports = { getAllUsers, getAUser, updateUser, deleteUser };
