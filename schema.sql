CREATE TABLE IF NOT EXISTS signup_submissions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    experience TEXT NOT NULL,
    goal TEXT NOT NULL,
    salary TEXT NOT NULL,
    age INTEGER NOT NULL,
    investing TEXT NOT NULL,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_signup_email
ON signup_submissions(email);

CREATE INDEX IF NOT EXISTS idx_signup_created_at
ON signup_submissions(created_at);