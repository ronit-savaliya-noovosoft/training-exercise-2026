const jobsRepository = require("./repositories/jobs.repository");
const jobsService = require("./services/jobs.service");
const mailWorker = require("./mail.worker");

const BATCH_SIZE = 10;
const POLL_INTERVAL = 5000;

async function processJobs(){
    const jobs = await jobsRepository.getPendingJobs(BATCH_SIZE);

    for(const job of jobs){
        await jobsService.processJob(job);
    }
}

async function startWorker(){
    console.log("Jobs worker started");

    try{
        await processJobs();
    }
    catch (e){
        console.error("Worker Error:", e.message);
    }
}

mailWorker.startEmailWorker().catch(console.error);
setInterval(startWorker, POLL_INTERVAL);
