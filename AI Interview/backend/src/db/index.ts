import sqlite3 from 'sqlite3';
import path from 'path';
import fs from 'fs';

const dbPath = path.resolve(__dirname, '../../database.sqlite');
const db = new sqlite3.Database(dbPath);

export const query = (text: string, params: any[] = []): Promise<any[]> => {
    return new Promise((resolve, reject) => {
        // Simple check: if it starts with SELECT, use all(), otherwise run()
        const command = text.trim().split(' ')[0].toUpperCase();
        if (command === 'SELECT') {
            db.all(text, params, (err, rows) => {
                if (err) reject(err);
                else resolve(rows);
            });
        } else {
            db.run(text, params, function (err) {
                if (err) reject(err);
                else {
                    // Start of workaround to simulate pg-like return for INSERT/UPDATE
                    // SQLite doesn't support RETURNING in older versions or standard driver easily without callback context
                    // For simply CRUD, we might need to fetch the row if we need it back, or just return this context
                    resolve(this as any);
                }
            });
        }
    });
};

export const initDb = async () => {
    const schemaPath = path.join(__dirname, 'schema.sql');
    const schemaSql = fs.readFileSync(schemaPath, 'utf8');

    // SQLite executes one statement at a time generally with run, but exec works for scripts
    return new Promise<void>((resolve, reject) => {
        db.exec(schemaSql, (err) => {
            if (err) {
                console.error("Error initializing DB:", err);
                reject(err);
            } else {
                console.log("Database initialized (SQLite).");
                resolve();
            }
        });
    });
};

export default db;
