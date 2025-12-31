import express from 'express';
import { getCandidates, addCandidate } from '../controllers/candidatesController';
// import { authenticateToken } from '../middleware/auth';

const router = express.Router();
// router.use(authenticateToken); 

router.get('/', getCandidates);
router.post('/', addCandidate);

export default router;
