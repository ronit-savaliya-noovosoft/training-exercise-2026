const taxRepository = require('../repositories/tax.repository');

async function markTaxStatusPaid(documentId){
    try{
        return await taxRepository.markTaxStatusPaid(documentId);
    }
    catch (e) {
        throw new Error(`Error Message: ${e.message}`);
    }
}


module.exports = {
    markTaxStatusPaid
}