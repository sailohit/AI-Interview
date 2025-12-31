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
exports.addCandidate = exports.getCandidates = void 0;
const uuid_1 = require("uuid");
const db_1 = require("../db");
const catchAsync_1 = require("../utils/catchAsync");
exports.getCandidates = (0, catchAsync_1.catchAsync)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const candidates = yield (0, db_1.query)('SELECT * FROM candidates ORDER BY created_at DESC');
    res.json(candidates);
}));
exports.addCandidate = (0, catchAsync_1.catchAsync)((req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    const { name, email, phone, technology, experience } = req.body;
    const id = (0, uuid_1.v4)();
    yield (0, db_1.query)(`INSERT INTO candidates (id, name, email, phone, technology, experience, status) 
         VALUES (?, ?, ?, ?, ?, ?, 'Registered')`, [id, name, email, phone, technology, experience]);
    res.status(201).json({ id, name, email, phone, technology, experience, status: 'Registered' });
}));
