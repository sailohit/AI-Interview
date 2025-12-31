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
exports.resetPassword = exports.createUser = exports.getUsers = exports.login = void 0;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const uuid_1 = require("uuid");
const db_1 = require("../db");
const errorHandler_1 = require("../middleware/errorHandler");
const catchAsync_1 = require("../utils/catchAsync");
const AppError_1 = require("../utils/AppError");
exports.login = (0, catchAsync_1.catchAsync)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const { username, password } = req.body;
    const [user] = yield (0, db_1.query)('SELECT * FROM users WHERE username = ? OR email = ?', [username, username]);
    if (!user || !(yield bcryptjs_1.default.compare(password, user.password))) {
        throw new AppError_1.AppError('Invalid credentials', 401);
    }
    errorHandler_1.logger.info(`User logged in: ${user.username}`);
    res.json({ username: user.username, role: user.role, id: user.id });
}));
exports.getUsers = (0, catchAsync_1.catchAsync)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const users = yield (0, db_1.query)('SELECT id, username, email, role, status, created_at FROM users ORDER BY created_at DESC');
    res.json(users);
}));
exports.createUser = (0, catchAsync_1.catchAsync)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const { username, email, password, role } = req.body;
    // Manual check removed as express-validator handles it
    // But keeping logical checks if needed
    const id = (0, uuid_1.v4)();
    const salt = yield bcryptjs_1.default.genSalt(10);
    const hashedPassword = yield bcryptjs_1.default.hash(password, salt);
    try {
        yield (0, db_1.query)('INSERT INTO users (id, username, email, password, role) VALUES (?, ?, ?, ?, ?)', [id, username, email, hashedPassword, role]);
    }
    catch (err) {
        if (err.message && err.message.includes('UNIQUE constraint')) {
            throw new AppError_1.AppError('Username or email already exists', 400);
        }
        throw err;
    }
    errorHandler_1.logger.info(`User created: ${username}`);
    res.status(201).json({ id, username, email, role, status: 'Active' });
}));
exports.resetPassword = (0, catchAsync_1.catchAsync)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const { id } = req.params;
    const { password } = req.body;
    const salt = yield bcryptjs_1.default.genSalt(10);
    const hashedPassword = yield bcryptjs_1.default.hash(password, salt);
    yield (0, db_1.query)('UPDATE users SET password = ? WHERE id = ?', [hashedPassword, id]);
    errorHandler_1.logger.info(`Password reset for user ${id}`);
    res.json({ message: "Password updated successfully" });
}));
