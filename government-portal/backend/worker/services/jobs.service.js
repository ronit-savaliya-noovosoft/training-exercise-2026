const { JOB_TYPE } = require("../constants/jobs.constants");
const jobsRepository = require("../repositories/jobs.repository");
const aadhaarHandler = require("../handlers/aadhaar.handler");
const panHandler = require("../handlers/pan.handler");

async function processJob(job){
    try{
        switch (job.type){
            case JOB_TYPE.AADHAAR_NAME_CHANGE:
                await aadhaarHandler.updateAadhaarName(job)
                break;
            case JOB_TYPE.AADHAAR_ADDRESS_CHANGE:
                await aadhaarHandler.updateAadhaarAddress(job);
                break;
            case JOB_TYPE.PAN_DETAILS_CHANGE:
                await panHandler.updatePanDetails(job);
                break;
            case JOB_TYPE.TAX_FILING:
                // tax handler
                break;
            default:
                throw new Error(`Unknown job type: ${job.type}`);
        }

        await jobsRepository.markJobCompleted(job.id);
    }
    catch (e){
        console.log(e);
        await jobsRepository.markJobFailed(job.id, e.message);
    }
}

module.exports = { processJob };