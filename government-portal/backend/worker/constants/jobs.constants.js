const JOB_TYPE = Object.freeze({
    AADHAAR_NAME_CHANGE: "aadhaar_name_change",
    AADHAAR_ADDRESS_CHANGE: "aadhaar_address_change",
    PAN_DETAILS_CHANGE: "pan_details_change",
    TAX_FILING: "tax_filing"
});

const JOB_STATUS = Object.freeze({
    PENDING: "pending",
    IN_PROCESS: "in_process",
    COMPLETED: "completed",
    FAILED: "failed"
});

const POLL_INTERVAL = 5000;
const VISIBILITY_TIMEOUT = 60000;
const BATCH_SIZE = 10;

module.exports = { JOB_STATUS, JOB_TYPE, POLL_INTERVAL, BATCH_SIZE, VISIBILITY_TIMEOUT };