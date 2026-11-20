import {apiRequest} from "../../../utils/api.js";
import {
    ALL_ACCOUNTS,
    CREATE_ACCOUNT,
    MY_ACCOUNTS,
    SELECT_ACCOUNT,
    DEACTIVATE_ACCOUNT,
    REQUEST_FOR_CREATE_ACCOUNT,
    GET_PENDING_REQUESTS, CANCEL_ACCOUNT_REQUEST, GET_REQUESTS_FOR_CUSTOMER
} from "../constants.js";


export async function getAllAccounts(page, limit, search){
    const params = new URLSearchParams({
        page: page,
        limit: limit,
        search: search
    });

    return await apiRequest(`${ALL_ACCOUNTS}?${params.toString()}`, "GET");
}

export async function getMyAccounts(){
    return await apiRequest(`${MY_ACCOUNTS}`, "GET");
}

export async function selectAccount(accountId){
    return await apiRequest(`${SELECT_ACCOUNT}`, "POST",
        { accountId });
}

export async function createAccountCreationRequest(){
    return await apiRequest(`${REQUEST_FOR_CREATE_ACCOUNT}`, "POST");
}

export async function createAccount(userId, requestId){
    return await apiRequest(`${CREATE_ACCOUNT}`, "POST",
        { userId, requestId });
}

export async function deactivateAccount(accountId){
    return await apiRequest(`${DEACTIVATE_ACCOUNT}`, "POST",
        { accountId });
}

export async function getPendingAccountRequests(limit){
    return await apiRequest(`${GET_PENDING_REQUESTS}?limit=${limit}`, "GET");
}

export async function cancelAccountRequest(userId, requestId){
    return await apiRequest(`${CANCEL_ACCOUNT_REQUEST}`, "POST",
        { userId, requestId });
}

export async function getRequestsForCustomer(){
    return await apiRequest(`${GET_REQUESTS_FOR_CUSTOMER}`, "GET");
}