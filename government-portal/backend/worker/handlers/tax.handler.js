const taxService = require("../services/tax.service");

async function markTaxStatusPaid(job){
    const documentId = job.document_id;

    if (!documentId) {
        throw new Error("document ID is missing from job data");
    }

    await taxService.markTaxStatusPaid(documentId);
}

module.exports = {
    markTaxStatusPaid
}