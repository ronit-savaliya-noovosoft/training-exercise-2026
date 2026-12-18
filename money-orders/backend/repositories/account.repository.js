const queries = require("../queries/account.queries");
const db = require("../config/db");
const accountQueries = require("../queries/account.queries");

async function getCustomerAccounts(){
    const result = await db.query(queries.GET_CUSTOMER_ACCOUNTS);

    return result.rows;
}

async function getAccountBalance(custId, accountId){
    const result = await db.query(queries.GET_ACCOUNT_BALANCE,
        [custId, accountId]);

    return result.rows[0] || null;
}

async function getAccountBalanceByAccountId(accountId){
    const result = await db.query(queries.GET_ACCOUNT_BALANCE_BY_ACCOUNT_ID, [accountId]);

    return result.rows[0] || null;
}

async function getAccountDetails(client, accountId){
    const result = await client.query(queries.GET_ACCOUNT_DETAILS, [accountId]);

    return result.rows;
}

async function getMyAccounts(customerId){
    const result = await db.query(queries.GET_ACCOUNTS_OF_CUSTOMER,
        [customerId]);

    return result.rows;
}

async function getAccountByCustomer(accountId, customerId){
    const result = await db.query(queries.GET_ACCOUNT_OF_CUSTOMER,
        [accountId, customerId]);

    return result.rows[0];
}

async function createAccount(client, account_number, cust_id, balance){
    return await client.query(
        queries.CREATE_ACCOUNT,
        [account_number, cust_id, balance]
    );
}

async function getLastAccountNumber(){
    const result = await db.query(
        queries.GET_LAST_ACCOUNT_NO
    );

    return result.rows[0].max;
}

async function deactivateAccount(account_id){
    return await db.query(
        queries.DEACTIVATE_ACCOUNT,
        [account_id]
    );
}

async function getAllAccounts(limit = 10, offset = 0, search = null){
    const result = await db.query(queries.GET_ALL_ACCOUNTS,
        [limit, offset, search]);

    return result.rows;
}

async function createRequestForAccountCreation(data){
    const result = await db.query(queries.INSERT_REQUEST_FOR_ACCOUNT_CREATION, [data]);

    return result.rows[0];
}

async function getPendingAccountRequests(limit){
    const finalLimit = (!limit || limit === 'undefined' || limit === 'null')
        ? null
        : Number(limit);
    const result = await db.query(queries.GET_PENDING_ACCOUNT_REQUESTS, [finalLimit]);

    return result.rows;
}

async function markApproved(client, requestId){
    await client.query(
        queries.UPDATE_REQUEST_STATUS_APPROVED,
        [requestId]
    );
}

async function markCancelled(client, requestId){
    await client.query(
        queries.UPDATE_REQUEST_STATUS_CANCELLED,
        [requestId]
    );
}

async function getRequestsByUserId(userId){
    const result = await db.query(queries.GET_REQUEST_BY_USER_ID,
        [userId]
    );

    return result.rows;
}

async function countPendingAccountRequests(userId){
    const result = await db.query(queries.COUNT_PENDING_ACCOUNT_REQUESTS,
        [userId]
    );

    return result.rows[0];
}

module.exports = {
    getCustomerAccounts,
    getAccountBalance,
    getAccountDetails,
    getAccountBalanceByAccountId,
    getMyAccounts,
    getAccountByCustomer,
    createAccount,
    getLastAccountNumber,
    deactivateAccount,
    getAllAccounts,
    createRequestForAccountCreation,
    getPendingAccountRequests,
    markApproved,
    markCancelled,
    getRequestsByUserId,
    countPendingAccountRequests
};