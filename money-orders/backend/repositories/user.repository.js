const db = require("../config/db");
const queries = require("../queries/user.queries");

async function deactivateUser(user_id){
    return await db.query(
        queries.DEACTIVATE_USER,
        [user_id]
    );
}

async function getAllUsers(limit = 10, offset = 0, search = null){
    const result = await db.query(queries.GET_ALL_USERS,
        [limit, offset, search]);

    return result.rows;
}

module.exports = {
    deactivateUser,
    getAllUsers
}