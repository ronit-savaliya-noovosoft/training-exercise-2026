const UPDATE_PAN_DETAILS = `
    UPDATE DOCUMENTS 
    SET document_data = $2
    WHERE id = $1
`;

module.exports = {
    UPDATE_PAN_DETAILS
}