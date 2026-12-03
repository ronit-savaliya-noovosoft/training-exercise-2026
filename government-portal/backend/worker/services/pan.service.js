const panRepository = require('../repositories/pan.repository');

async function updatePanDetails(documentId, documentData){
    try{
        return await panRepository.updatePanDetails(documentId, documentData);
    }
    catch (e) {
        throw new Error(`Error Message: ${e.message}`);
    }
}

module.exports = {
    updatePanDetails
}
