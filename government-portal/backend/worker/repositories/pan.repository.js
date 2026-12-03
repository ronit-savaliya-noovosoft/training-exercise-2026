const db = require('../../config/db');
const panQueries = require('../queries/pan.queries');

async function updatePanDetails(documentId, documentData){
    const result = await db.query(panQueries.UPDATE_PAN_DETAILS,
        [documentId, documentData]);

    return result.rows[0];
}

module.exports = {
    updatePanDetails
}