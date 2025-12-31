"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.initDb = exports.query = void 0;
const sqlite3_1 = __importDefault(require("sqlite3"));
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
const dbPath = path_1.default.resolve(__dirname, '../../database.sqlite');
const db = new sqlite3_1.default.Database(dbPath);
const query = (text, params = []) => {
    return new Promise((resolve, reject) => {
        // Simple check: if it starts with SELECT, use all(), otherwise run()
        const command = text.trim().split(' ')[0].toUpperCase();
        if (command === 'SELECT') {
            db.all(text, params, (err, rows) => {
                if (err)
                    reject(err);
                else
                    resolve(rows);
            });
        }
        else {
            db.run(text, params, function (err) {
                if (err)
                    reject(err);
                else {
                    // Start of workaround to simulate pg-like return for INSERT/UPDATE
                    // SQLite doesn't support RETURNING in older versions or standard driver easily without callback context
                    // For simply CRUD, we might need to fetch the row if we need it back, or just return this context
                    resolve(this);
                }
            });
        }
    });
};
exports.query = query;
const initDb = () => __awaiter(void 0, void 0, void 0, function* () {
    const schemaPath = path_1.default.join(__dirname, 'schema.sql');
    const schemaSql = fs_1.default.readFileSync(schemaPath, 'utf8');
    // SQLite executes one statement at a time generally with run, but exec works for scripts
    return new Promise((resolve, reject) => {
        db.exec(schemaSql, (err) => {
            if (err) {
                console.error("Error initializing DB:", err);
                reject(err);
            }
            else {
                console.log("Database initialized (SQLite).");
                resolve();
            }
        });
    });
});
exports.initDb = initDb;
exports.default = db;
