const users = require("../service/userServices");

async function getAllUsers(req, res) {
    const data = await users.getAllUsers();
    res.json({ success: true, message: "Users fetched successfully", count: data.length, data });
}

async function getAUser(req, res) {
    const data = await users.getAUser(req.params.id);
    res.json({ success: true, message: "User fetched successfully", data });
}

async function updateUser(req, res) {
    const data = await users.updateUser(req.params.id, req.user.role, req.body);
    res.json({ success: true, message: "User updated successfully", data });
}

async function deleteUser(req, res) {
    await users.deleteUser(req.params.id);
    res.json({ success: true, message: "User deleted successfully" });
}

module.exports = { getAllUsers, getAUser, updateUser, deleteUser };
