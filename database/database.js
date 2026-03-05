const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const logger = require('../utils/logger');

const dbPath = path.join(__dirname, '../data/osint.db');
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        logger.error('Could not connect to database', err);
    } else {
        logger.success('Connected to SQLite database');
    }
});

// Initialize tables
db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS search_history (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        userId TEXT,
        guildId TEXT,
        command TEXT,
        query TEXT,
        timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS usage_stats (
        userId TEXT PRIMARY KEY,
        commandCount INTEGER DEFAULT 0
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS investigation_reports (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        userId TEXT,
        title TEXT,
        content TEXT,
        timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);
});

const database = {
    logSearch: (userId, guildId, command, query) => {
        db.run('INSERT INTO search_history (userId, guildId, command, query) VALUES (?, ?, ?, ?)',
            [userId, guildId, command, query], (err) => {
                if (err) logger.error('Error logging search', err);
            });

        db.run('INSERT INTO usage_stats (userId, commandCount) VALUES (?, 1) ON CONFLICT(userId) DO UPDATE SET commandCount = commandCount + 1',
            [userId], (err) => {
                if (err) logger.error('Error updating usage stats', err);
            });
    },
    saveReport: (userId, title, content) => {
        return new Promise((resolve, reject) => {
            db.run('INSERT INTO investigation_reports (userId, title, content) VALUES (?, ?, ?)',
                [userId, title, content], function (err) {
                    if (err) {
                        logger.error('Error saving report', err);
                        reject(err);
                    } else {
                        resolve(this.lastID);
                    }
                });
        });
    }
};

module.exports = database;
