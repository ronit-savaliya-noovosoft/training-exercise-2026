const taxQueries = require('../queries/tax.queries');
const db = require("../../config/db");

async function markTaxStatusPaid(documentId){
    const result = await db.query(taxQueries.MARK_TAX_STATUS_PAID,
        [documentId]);

    return result.rows[0];
}

module.exports = {
    markTaxStatusPaid
}