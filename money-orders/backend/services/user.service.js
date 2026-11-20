const userRepository = require("../repositories/user.repository");

async function deactivateUser(userId){
    return await userRepository.deactivateUser(userId);
}

async function getAllUsers(query){
    const page = Math.max(1, parseInt(query.page, 10) || 1);
    const limit = Math.max(10, parseInt(query.limit) || 1);
    const offset = (page-1) * limit;

    const users = await userRepository.getAllUsers(limit, offset, query.search) || [];

    const total = Number(users[0]?.total ?? 0);

    return {
        status: "success",
        users,
        pagination: {
            page,
            limit,
            total,
            totalPages: (Math.ceil(total/limit))
        }
    }
}

module.exports = {
    deactivateUser,
    getAllUsers
}
