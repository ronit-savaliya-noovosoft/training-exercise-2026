const { Pool } = require('pg');
require("dotenv").config();

const pool = new Pool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
});

// 1. Adjust table & column names to match your existing schema
const CONFIG = {
    accountsTable: 'accounts',
    accountIdCol: 'id',
    accountNumberCol: 'account_number',
    customerIdCol: 'cust_id',
    balanceCol: 'balance',
    jobsTable: 'jobs',
    transactionTable: 'transactions',
    pollIntervalMs: 1000,
    timeoutMs: 60000,
};

const TEST_ACCOUNTS = [
    { id: 9001, initialBalance: 10000, accountNumber: '6489 9727 9168 9525', customerId: 2 }, // Hotspot account
    { id: 9002, initialBalance: 10000, accountNumber: '6489 9727 9168 9526', customerId: 3 }, // Deadlock pair A
    { id: 9003, initialBalance: 10000, accountNumber: '6489 9727 9168 9527', customerId: 7 }, // Deadlock pair B
    { id: 9004, initialBalance: 500, accountNumber: '6489 9727 9168 9528', customerId: 8 },   // Low balance (for rollback testing)
    { id: 9005, initialBalance: 10000, accountNumber: '6489 9727 9168 9529', customerId: 9 }, // Ring transfer account
];

async function setupAccounts(client) {
    for (const acc of TEST_ACCOUNTS) {
        await client.query(
            `INSERT INTO ${CONFIG.accountsTable} (${CONFIG.accountIdCol}, ${CONFIG.accountNumberCol}, ${CONFIG.customerIdCol}, ${CONFIG.balanceCol})
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (${CONFIG.accountIdCol}) DO UPDATE SET ${CONFIG.balanceCol} = $4`,
            [acc.id, acc.accountNumber, acc.customerId, acc.initialBalance]
        );
    }
}

function buildTestJobs() {
    const jobs = [];
    // Track exact expected delta per account for every valid job
    const expectedBalances = Object.fromEntries(
        TEST_ACCOUNTS.map((a) => [a.id, a.initialBalance])
    );

    // Case 1: 400 High-Contention Hotspot jobs on Account 9001 (+100, then -100)
    for (let i = 0; i < 200; i++) {
        jobs.push({ type: 'deposit', from_account_id: null, to_account_id: 9001, amount: 50, expectSuccess: true });
        expectedBalances[9001] += 50;

        jobs.push({ type: 'withdraw', from_account_id: 9001, to_account_id: null, amount: 30, expectSuccess: true });
        expectedBalances[9001] -= 30;
    }

    // Case 2: 200 Bidirectional Deadlock Pairs (9002 <-> 9003)
    for (let i = 0; i < 100; i++) {
        jobs.push({ type: 'transfer', from_account_id: 9002, to_account_id: 9003, amount: 25, expectSuccess: true });
        expectedBalances[9002] -= 25;
        expectedBalances[9003] += 25;

        jobs.push({ type: 'transfer', from_account_id: 9003, to_account_id: 9002, amount: 15, expectSuccess: true });
        expectedBalances[9003] -= 15;
        expectedBalances[9002] += 15;
    }

    // Case 3: Insufficient Funds / Atomicity Check on Account 9004 (Balance = 500)
    jobs.push({ type: 'withdraw', from_account_id: 9004, to_account_id: null, amount: 200, expectSuccess: true });
    expectedBalances[9004] -= 200; // Remaining: 300

    // Should fail and roll back completely (300 - 999 < 0)
    jobs.push({ type: 'withdraw', from_account_id: 9004, to_account_id: null, amount: 999, expectSuccess: false });

    // Case 4: Ring transfers (9001 -> 9002 -> 9003 -> 9005 -> 9001)
    const ring = [9001, 9002, 9003, 9005];
    for (let i = 0; i < 400; i++) {
        const from_account_id = ring[i % ring.length];
        const to_account_id = ring[(i + 1) % ring.length];
        jobs.push({ type: 'transfer', from_account_id, to_account_id, amount: 10, expectSuccess: true });
        expectedBalances[from_account_id] -= 10;
        expectedBalances[to_account_id] += 10;
    }

    // Shuffle jobs so all 5 servers hit mixed scenarios concurrently
    jobs.sort(() => Math.random() - 0.5);
    return { jobs, expectedBalances };
}

async function runSimulation() {
    const client = await pool.connect();
    try {
        console.log('1. Seeding test accounts...');
        await setupAccounts(client);

        const { jobs, expectedBalances } = buildTestJobs();

        console.log(`2. Inserting ${jobs.length} fake jobs into queue...`);

        const insertedIds = [];
        // Insert all jobs in one transaction so all 5 servers see the burst simultaneously
        await client.query('BEGIN');
        for (const job of jobs) {
            const transaction = await client.query(
                `INSERT INTO ${CONFIG.transactionTable} (
                    type, from_account_id, to_account_id, amount ,status
                )
                 VALUES ($1, $2, $3, $4, $5)
                     RETURNING id, type, from_account_id, to_account_id, amount ,status
                 `,
                [job.type, job.from_account_id, job.to_account_id, job.amount, 'pending']
            )

            job.transactionId = transaction.rows[0].id;

            // Adjust this INSERT to match your jobs table columns & payload structure
            const res = await client.query(
                `INSERT INTO ${CONFIG.jobsTable} (type, status, data, created_at)
                VALUES ($1, 'pending', $2, NOW()) RETURNING id`,
                [job.type, JSON.stringify(job)]
            );
            insertedIds.push(res.rows[0].id);
        }
        await client.query('COMMIT');

        console.log('3. Waiting for your 5 servers to process all jobs...');
        const startTime = Date.now();
        while (true) {
            const { rows } = await client.query(
                `SELECT status, COUNT(*)::int AS count
                 FROM ${CONFIG.jobsTable}
                 WHERE id = ANY($1)
                 GROUP BY status`,
                [insertedIds]
            );

            const pendingOrRunning = rows
                .filter((r) => ['pending', 'in_process'].includes(r.status))
                .reduce((sum, r) => sum + r.count, 0);

            if (pendingOrRunning === 0) {
                console.log(`   All jobs finished in ${((Date.now() - startTime) / 1000).toFixed(2)}s.\n`);
                break;
            }

            // if (Date.now() - startTime > CONFIG.timeoutMs) {
            //     console.error('   TIMEOUT: Some jobs are still stuck in pending or in_process:', rows);
            //     break;
            // }
            await new Promise((r) => setTimeout(r, CONFIG.pollIntervalMs));
        }

        console.log('4. Running ACID & Consistency Analysis...\n');
        await analyzeResults(client, insertedIds, expectedBalances);
    }
    catch (e) {
        client.query("ROLLBACK");
        console.log("Script failed in insert data: ", e.message);
    }
    finally {
        client.release();
        await pool.end();
    }
}

async function analyzeResults(client, jobIds, expectedBalances) {
    let allPassed = true;

    // Check 1: Job Status Breakdown
    const statusRes = await client.query(
        `SELECT status, COUNT(*)::int AS count FROM ${CONFIG.jobsTable} WHERE id = ANY($1) GROUP BY status`,
        [jobIds]
    );
    console.log('--- Job Status Breakdown ---');
    console.table(statusRes.rows);

    // Check 2: Account-by-Account Balance Verification
    const accIds = Object.keys(expectedBalances).map(Number);
    const accRes = await client.query(
        `SELECT ${CONFIG.accountIdCol} AS id, ${CONFIG.balanceCol}::numeric AS actual
         FROM ${CONFIG.accountsTable}
         WHERE ${CONFIG.accountIdCol} = ANY($1)
         ORDER BY ${CONFIG.accountIdCol}`,
         [accIds]
    );

    console.log('--- Account Balance Consistency Report ---');
    const report = accRes.rows.map((row) => {
        const expected = expectedBalances[row.id];
        const actual = Number(row.actual);
        const diff = Number((actual - expected).toFixed(2));
        const status = diff === 0 ? 'PASS' : 'FAIL (RACE CONDITION / DOUBLE PROCESS)';
        if (diff !== 0) allPassed = false;
        return { account_id: row.id, expected, actual, diff, status };
    });
    console.table(report);

    // Check 3: Total System Conservation of Money
    const expectedTotal = Object.values(expectedBalances).reduce((a, b) => a + b, 0);
    const actualTotal = report.reduce((a, r) => a + r.actual, 0);
    console.log(`Total System Balance -> Expected: ${expectedTotal} | Actual: ${actualTotal}`);

    if (allPassed && expectedTotal === actualTotal) {
        console.log('\nRESULT: ALL ACID CHECKS PASSED.');
    } else {
        console.error('\nRESULT: CONSISTENCY VIOLATION DETECTED! Check row locking and job claiming.');
    }
}

runSimulation().catch(console.error);
