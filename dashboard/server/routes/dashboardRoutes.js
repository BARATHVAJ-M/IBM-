import express from 'express';
import { getDashboardData, getAllProjects, getAllUsers, getTeamMembers } from '../controllers/dashboardController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', protect, getDashboardData);
router.get('/data/projects', protect, getAllProjects);
router.get('/data/users', protect, getAllUsers);
router.get('/data/team', protect, getTeamMembers);

export default router;
