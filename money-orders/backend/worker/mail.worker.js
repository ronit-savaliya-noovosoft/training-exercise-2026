const boss = require('../config/pgboss');
const transactionHandler = require('./handlers/transaction.handler');

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function startEmailWorker() {
    await boss.start();
    await boss.createQueue("email-queue");

    await boss.work("email-queue", { teamSize: 1, teamConcurrency: 1 }, async ([job]) => {
        console.log(job);
        const { type, amount, account } = job.data;
        await transactionHandler.mailForTransaction(type, amount, account);
        await sleep(500);
    });
}

module.exports = { startEmailWorker };