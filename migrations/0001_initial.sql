CREATE TABLE user (id TEXT PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL UNIQUE, emailVerified INTEGER NOT NULL, image TEXT, createdAt DATE NOT NULL, updatedAt DATE NOT NULL);
CREATE TABLE session (id TEXT PRIMARY KEY, expiresAt DATE NOT NULL, token TEXT NOT NULL UNIQUE, createdAt DATE NOT NULL, updatedAt DATE NOT NULL, ipAddress TEXT, userAgent TEXT, userId TEXT NOT NULL REFERENCES user(id) ON DELETE CASCADE);
CREATE INDEX session_user ON session(userId);
CREATE TABLE account (id TEXT PRIMARY KEY, accountId TEXT NOT NULL, providerId TEXT NOT NULL, userId TEXT NOT NULL REFERENCES user(id) ON DELETE CASCADE, accessToken TEXT, refreshToken TEXT, idToken TEXT, accessTokenExpiresAt DATE, refreshTokenExpiresAt DATE, scope TEXT, password TEXT, createdAt DATE NOT NULL, updatedAt DATE NOT NULL);
CREATE TABLE verification (id TEXT PRIMARY KEY, identifier TEXT NOT NULL, value TEXT NOT NULL, expiresAt DATE NOT NULL, createdAt DATE NOT NULL, updatedAt DATE NOT NULL);
CREATE INDEX verification_identifier ON verification(identifier);
CREATE TABLE rateLimit (id TEXT PRIMARY KEY, key TEXT NOT NULL UNIQUE, count INTEGER NOT NULL, lastRequest BIGINT NOT NULL);
CREATE TABLE profiles (user_id TEXT PRIMARY KEY REFERENCES user(id) ON DELETE CASCADE, gender TEXT NOT NULL, age_range TEXT NOT NULL, country TEXT NOT NULL);
CREATE TABLE comparisons (id TEXT PRIMARY KEY, name TEXT NOT NULL, change TEXT NOT NULL, description TEXT NOT NULL, image TEXT NOT NULL, baseline TEXT NOT NULL, position INTEGER NOT NULL UNIQUE);
CREATE TABLE votes (user_id TEXT NOT NULL REFERENCES user(id) ON DELETE CASCADE, comparison_id TEXT NOT NULL REFERENCES comparisons(id), rating INTEGER NOT NULL CHECK(rating BETWEEN -2 AND 2), created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, PRIMARY KEY(user_id, comparison_id));
CREATE INDEX votes_comparison ON votes(comparison_id, rating);
CREATE TABLE reports (id TEXT PRIMARY KEY, comparison_id TEXT NOT NULL REFERENCES comparisons(id), user_id TEXT REFERENCES user(id), reason TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
-- Local delivery only; API requires loopback host and a private development flag.
CREATE TABLE local_mail (id TEXT PRIMARY KEY, email TEXT NOT NULL, kind TEXT NOT NULL, body TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
INSERT INTO comparisons VALUES
('nina-shorter-hair', 'Nina', 'Shorter hair', 'Nina is thinking about going shorter. What do you think?', '/images/nina-pair.png', '[5,10,25,40,20]', 1),
('theo-glasses', 'Theo', 'A new pair of glasses', 'Theo has his eye on these frames. A good change?', '/images/theo-pair.png', '[9,18,31,28,14]', 2),
('maya-fringe', 'Maya', 'A curly fringe', 'Maya is considering a fringe. Does it suit her?', '/images/maya-pair.png', '[0,0,0,0,0]', 3);
