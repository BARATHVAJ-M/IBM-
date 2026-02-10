import express from 'express';
import { protect, authorize } from '../middleware/authMiddleware.js';
import User from '../models/User.js';
import Project from '../models/Project.js';
import Notification from '../models/Notification.js';

const router = express.Router();

// @desc    Create a new user (Admin only)
// @route   POST /api/admin/create-user
router.post('/create-user', protect, authorize('admin'), async (req, res) => {
    try {
        const { name, email, password, role, phone } = req.body;

        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.status(400).json({ message: 'User already exists' });
        }

        const user = await User.create({ name, email, password, role, phone });
        res.status(201).json({
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            phone: user.phone
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Create a new project (Admin only)
// @route   POST /api/admin/create-project
router.post('/create-project', protect, authorize('admin'), async (req, res) => {
    try {
        const { name, description, status, dueDate, projectManager, teamLead, teamMembers } = req.body;

        const project = await Project.create({
            name,
            description,
            status: status || 'active',
            progress: 0,
            dueDate,
            projectManager,
            teamLead,
            teamMembers: teamMembers || []
        });

        // NOTIFICATION LOGIC
        if (projectManager) {
            await Notification.create({
                recipient: projectManager,
                message: `You have been assigned as Project Manager for "${name}"`,
                type: 'info',
                relatedId: project._id
            });
        }
        if (teamLead) {
            await Notification.create({
                recipient: teamLead,
                message: `You are the Team Lead for "${name}"`,
                type: 'info',
                relatedId: project._id
            });
        }
        if (teamMembers && teamMembers.length > 0) {
            const notifications = teamMembers.map(memberId => ({
                recipient: memberId,
                message: `You have been added to project "${name}"`,
                type: 'info',
                relatedId: project._id
            }));
            await Notification.insertMany(notifications);
        }

        res.status(201).json(project);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Get all users (Admin only)
router.get('/users', protect, authorize('admin'), async (req, res) => {
    try {
        const users = await User.find().select('-password');
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Update user (Admin only)
// @route   PUT /api/admin/users/:id
router.put('/users/:id', protect, authorize('admin'), async (req, res) => {
    try {
        const user = await User.findById(req.params.id);

        if (user) {
            user.name = req.body.name || user.name;
            user.email = req.body.email || user.email;
            user.role = req.body.role || user.role;
            // No password update here for security, can only reset via another method if needed

            const updatedUser = await user.save();
            res.json({
                _id: updatedUser._id,
                name: updatedUser.name,
                email: updatedUser.email,
                role: updatedUser.role
            });
        } else {
            res.status(404).json({ message: 'User not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Update project (Admin only)
// @route   PUT /api/admin/projects/:id
router.put('/projects/:id', protect, authorize('admin'), async (req, res) => {
    try {
        const project = await Project.findById(req.params.id);

        if (project) {
            project.name = req.body.name || project.name;
            project.description = req.body.description || project.description;
            project.status = req.body.status || project.status;
            project.progress = req.body.progress !== undefined ? req.body.progress : project.progress;
            project.dueDate = req.body.dueDate || project.dueDate;
            project.projectManager = req.body.projectManager || project.projectManager;
            project.teamLead = req.body.teamLead || project.teamLead;
            project.teamMembers = req.body.teamMembers || project.teamMembers;

            const updatedProject = await project.save();
            res.json(updatedProject);
        } else {
            res.status(404).json({ message: 'Project not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

export default router;
