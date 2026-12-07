const { JOB_TYPE } = require("../constants/jobs.constants");
const jobsRepository = require("../repositories/jobs.repository");
const aadhaarHandler = require("../handlers/aadhaar.handler");
const panHandler = require("../handlers/pan.handler");
const taxHandler = require("../handlers/tax.handler");

const JOB_HANDLERS = Object.freeze({
    [JOB_TYPE.AADHAAR_NAME_CHANGE]: (job) => aadhaarHandler.updateAadhaarName(job),
    [JOB_TYPE.AADHAAR_ADDRESS_CHANGE]: (job) => aadhaarHandler.updateAadhaarAddress(job),
    [JOB_TYPE.PAN_DETAILS_CHANGE]: (job) => panHandler.updatePanDetails(job),
    [JOB_TYPE.TAX_FILING]: (job) => taxHandler.markTaxStatusPaid(job)
});

async function processJob(job){
    try{
        const handler = JOB_HANDLERS[job.type];

        if (!handler) {
            throw new Error(`Unknown job type: ${job.type}`);
        }

        await handler(job);
        await jobsRepository.markJobCompleted(job.id);
    }
    catch (e){
        console.log(e);
        await jobsRepository.markJobFailed(job.id, e.message);
    }
}

async function retryStuckJobs(){
    try{
        const result = await jobsRepository.retryStuckJobs();

        if(result.rows.length === 0){
            console.log("No any stuck jobs which mark as in process");
        }
    }
    catch (e) {
        console.log(e);
        throw e;
    }
}

module.exports = { processJob, retryStuckJobs };