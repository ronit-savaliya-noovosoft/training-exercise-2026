const MARK_TAX_STATUS_PAID = `
    UPDATE DOCUMENTS
    SET document_data = jsonb_set(document_data, '{status}', '"paid"')
    WHERE id = $1
`;

module.exports = {
    MARK_TAX_STATUS_PAID
}