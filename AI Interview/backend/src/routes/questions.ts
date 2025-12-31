import { Router } from 'express';
import { getQuestions, createQuestion, updateQuestion, deleteQuestion } from '../controllers/questionsController';
import { validate } from '../middleware/validate';
import { questionValidators } from '../middleware/validators';

const router = Router();

router.get('/', getQuestions);
router.post('/', validate(questionValidators.create), createQuestion);
router.put('/:id', validate(questionValidators.update), updateQuestion);
router.delete('/:id', deleteQuestion);

export default router;
