const panService = require('../services/pan.service');

async function updatePanDetails(job){
    const documentId = job.document_id;
    const documentData = job.job_data;

    if (!documentId) {
        throw new Error("document ID is missing from job data");
    }

    await panService.updatePanDetails(documentId, documentData);
}

module.exports = {
    updatePanDetails
}