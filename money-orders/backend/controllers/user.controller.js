const userService = require("../services/user.service");

async function deactivateUser(req, res){
    try{
        const { userId } = req.body;

        console.log(userId);

        await userService.deactivateUser(
            userId
        );

        return res.status(200).json({
            status: "success",
            message: "user deactivated successfully",
        });
    }
    catch (e){
        return res.status(500).json({
            message: "Failed to deactivate an user"
        });
    }
}

async function getAllUsers(req, res){
    try{
        const result = await userService.getAllUsers(req.query);
        return res.json(result);
    }
    catch (e) {
        console.log(e);
        return res.status(500).json({
            message: e.message
        });
    }
}

module.exports = {
    deactivateUser,
    getAllUsers
}