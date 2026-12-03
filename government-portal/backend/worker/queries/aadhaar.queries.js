const UPDATE_AADHAAR_NAME = `
    UPDATE DOCUMENTS
    SET document_data = jsonb_set(document_data, '{fullName}', to_jsonb($2::text))
    WHERE id = $1
`;

const UPDATE_AADHAAR_ADDRESS = `
    UPDATE DOCUMENTS
    SET document_data = jsonb_set(document_data, '{address}', to_jsonb($2::text))
    WHERE id = $1
`;

module.exports = {
    UPDATE_AADHAAR_NAME,
    UPDATE_AADHAAR_ADDRESS
}