const GET_ALL_USERS = `
    SELECT
        id,
        name,
        email,
        role,
        is_active,
        COUNT(*) OVER() AS total
    FROM USERS
    WHERE (
              $3::text IS NULL 
              OR name ILIKE '%' || $3 || '%'
              OR email ILIKE '%' || $3 || '%'
              OR role ILIKE '%' || $3 || '%'
    )
    AND role <> 'admin'
    ORDER BY name
    LIMIT $1
    OFFSET $2
`;

const DEACTIVATE_USER = `
    UPDATE USERS
    SET is_active = NOT is_active
    WHERE id = $1
`;

module.exports = {
    GET_ALL_USERS,
    DEACTIVATE_USER
}