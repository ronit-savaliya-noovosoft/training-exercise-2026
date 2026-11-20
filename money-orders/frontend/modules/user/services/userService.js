import {apiRequest} from "../../../utils/api.js";
import {ALL_USERS, DEACTIVATE_USER} from "../constants.js";

export async function getAllUsers(page, limit, search){
    const params = new URLSearchParams({
        page: page,
        limit: limit,
        search: search
    });

    return await apiRequest(`${ALL_USERS}?${params.toString()}`, "GET");
}

export async function deactivateUser(userId){
    return await apiRequest(`${DEACTIVATE_USER}`, "POST",
        { userId });
}