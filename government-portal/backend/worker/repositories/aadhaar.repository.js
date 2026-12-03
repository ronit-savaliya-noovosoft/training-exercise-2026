const db = require('../../config/db');
const aadhaarQueries = require('../queries/aadhaar.queries');

async function updateAadhaarName(documentId, fullName){
    const result = await db.query(aadhaarQueries.UPDATE_AADHAAR_NAME,
        [documentId, fullName]);

    return result.rows[0];
}

async function updateAadhaarAddress(documentId, address){
    const result = await db.query(aadhaarQueries.UPDATE_AADHAAR_ADDRESS,
        [documentId, address]);

    return result.rows[0];
}

module.exports = {
    updateAadhaarName,
    updateAadhaarAddress
}