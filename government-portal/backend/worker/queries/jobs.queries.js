const INSERT_JOB = `
    INSERT INTO JOBS (type, data)
    VALUES ($1, $2)
    RETURNING *
`;

const FETCH_PENDING_JOBS = `
    SELECT j.*, jt.priority
    FROM JOBS j
    JOIN JOB_TYPES jt
    ON jt.id = j.job_type_id
    WHERE j.status = 'pending' AND jt.is_active = true
    ORDER BY jt.priority - (EXTRACT(EPOCH FROM (NOW() - j.created_at))/60), j.id
    LIMIT $1;
`;

const MARK_JOB_IN_PROCESS = `
    UPDATE jobs AS j
    SET status = 'in_process',
        attempts = j.attempts + 1,
        updated_at = NOW(),
        locked_at = NOW(),
        locked_by = $2,
        expires_at = NOW() + INTERVAL '5 minutes'
    FROM job_types AS jt
    WHERE jt.id = j.job_type_id
      AND j.id = $1
      AND j.status = 'pending'
        RETURNING j.*, jt.name AS type
`;


const MARK_JOB_COMPLETED = `
    UPDATE JOBS
    SET status = 'completed',
        last_error = NULL,
        updated_at = NOW()
    WHERE id = $1
    RETURNING *
`;

const MARK_JOB_FAILED = `
    UPDATE JOBS
    SET status = CASE
            WHEN attempts>=max_attempts THEN 'failed'
            ELSE 'pending'
        END,
        last_error = $2,
        updated_at = NOW()
    WHERE id = $1
`;

const COUNT_JOBS = `
    SELECT COUNT(*) AS total
    FROM JOBS
`;

const RETRY_STUCK_JOBS = `
    UPDATE JOBS 
    SET status = 'pending', locked_at = NULL, expires_at = NULL 
    WHERE status = 'in_process' AND expires_at < NOW();
`;


module.exports = {
    INSERT_JOB,
    FETCH_PENDING_JOBS,
    MARK_JOB_COMPLETED,
    MARK_JOB_FAILED,
    MARK_JOB_IN_PROCESS,
    COUNT_JOBS,
    RETRY_STUCK_JOBS
}