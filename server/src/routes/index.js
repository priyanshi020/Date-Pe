import { Router } from 'express';
import { analyzeController } from '../controllers/analyzeController.js';
import { healthController } from '../controllers/healthController.js';
import { asyncHandler } from '../middleware/asyncHandler.js';

const router = Router();

router.get('/health', healthController);
router.post('/analyze', asyncHandler(analyzeController));

export default router;
