const aadhaarService = require('../services/aadhaar.service');

async function updateAadhaarName(job){
    const documentId = job.document_id;
    const fullName = job.job_data.fullName;

    console.log(fullName)
    if (!documentId) {
        throw new Error("document ID is missing from job data");
    }

    await aadhaarService.updateAadhaarName(documentId, fullName);
}

async function updateAadhaarAddress(job){
    const documentId = job.document_id;
    const address = job.job_data.address;

    if (!documentId) {
        throw new Error("document ID is missing from job data");
    }

    await aadhaarService.updateAadhaarAddress(documentId, address);
}

module.exports = {
    updateAadhaarName,
    updateAadhaarAddress
}