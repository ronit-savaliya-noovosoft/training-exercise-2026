const db = require('../config/db');
const jobsService = require('./services/jobs.service');
const jobsRepository = require('../worker/repositories/jobs.repository');
const {BATCH_SIZE, POLL_INTERVAL, VISIBILITY_TIMEOUT} = require("./constants/jobs.constants");

async function health(){
    const result = await db.query(
        `SELECT CURRENT_DATABASE()`
    );

    console.log(result.rows);
}

// setInterval(health, 5000);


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

async function retryStuckJobs(){

    try{
        await jobsService.retryStuckJobs();
    }
    catch (e){
        console.error("Worker Error:", e.message);
    }
}

setInterval(startWorker, POLL_INTERVAL);
setInterval(retryStuckJobs, VISIBILITY_TIMEOUT);