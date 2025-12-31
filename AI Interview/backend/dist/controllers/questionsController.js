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
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteQuestion = exports.updateQuestion = exports.createQuestion = exports.getQuestions = void 0;
const uuid_1 = require("uuid");
const db_1 = require("../db");
const errorHandler_1 = require("../middleware/errorHandler");
const catchAsync_1 = require("../utils/catchAsync");
exports.getQuestions = (0, catchAsync_1.catchAsync)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const { technology, complexity } = req.query;
    let sql = 'SELECT * FROM questions WHERE 1=1'; // Basic query builder pattern
    const params = [];
    if (technology) {
        sql += ' AND technology = ?';
        params.push(technology);
    }
    if (complexity) {
        sql += ' AND complexity = ?';
        params.push(complexity);
    }
    sql += ' ORDER BY created_at DESC';
    const questions = yield (0, db_1.query)(sql, params);
    // SQLite stores JSON as string, parse it back
    const parsedQuestions = questions.map((q) => (Object.assign(Object.assign({}, q), { options: q.options ? JSON.parse(q.options) : [] })));
    res.json(parsedQuestions);
}));
exports.createQuestion = (0, catchAsync_1.catchAsync)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const { text, type, options, correct_answer, technology, category, complexity } = req.body;
    // Validation is now handled by middleware
    const id = (0, uuid_1.v4)();
    const optionsString = options ? JSON.stringify(options) : null;
    yield (0, db_1.query)(`INSERT INTO questions (id, text, type, options, correct_answer, technology, category, complexity) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)`, [id, text, type, optionsString, correct_answer, technology, category, complexity]);
    errorHandler_1.logger.info(`Question created: ${id}`);
    res.status(201).json(Object.assign({ id }, req.body));
}));
exports.updateQuestion = (0, catchAsync_1.catchAsync)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const { id } = req.params;
    const { text, type, options, correct_answer, technology, category, complexity } = req.body;
    const optionsString = options ? JSON.stringify(options) : null;
    yield (0, db_1.query)(`UPDATE questions 
            SET text = ?, type = ?, options = ?, correct_answer = ?, technology = ?, category = ?, complexity = ?, version = version + 1 
            WHERE id = ?`, [text, type, optionsString, correct_answer, technology, category, complexity, id]);
    errorHandler_1.logger.info(`Question updated: ${id}`);
    res.json({ message: "Question updated successfully" });
}));
exports.deleteQuestion = (0, catchAsync_1.catchAsync)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const { id } = req.params;
    yield (0, db_1.query)('DELETE FROM questions WHERE id = ?', [id]);
    errorHandler_1.logger.info(`Question deleted: ${id}`);
    res.json({ message: "Question deleted successfully" });
}));
