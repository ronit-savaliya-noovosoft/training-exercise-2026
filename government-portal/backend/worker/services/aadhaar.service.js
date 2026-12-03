const aadhaarRepository = require('../repositories/aadhaar.repository');

async function updateAadhaarName(documentId, fullName){
    try{
        return await aadhaarRepository.updateAadhaarName(documentId, fullName);
    }
    catch (e) {
        throw new Error(`Error Message: ${e.message}`);
    }
}

async function updateAadhaarAddress(documentId, address){
    try{
        return await aadhaarRepository.updateAadhaarAddress(documentId, address);
    }
    catch (e) {
        throw new Error(`Error Message: ${e.message}`);
    }
}

module.exports = {
    updateAadhaarName,
    updateAadhaarAddress
}