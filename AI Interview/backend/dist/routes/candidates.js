"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const candidatesController_1 = require("../controllers/candidatesController");
// import { authenticateToken } from '../middleware/auth';
const router = express_1.default.Router();
// router.use(authenticateToken); 
router.get('/', candidatesController_1.getCandidates);
router.post('/', candidatesController_1.addCandidate);
exports.default = router;
