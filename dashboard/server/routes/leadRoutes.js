import express from 'express';
import { protect, authorize } from '../middleware/authMiddleware.js';
import Project from '../models/Project.js';
import Task from '../models/Task.js';
import User from '../models/User.js';
import Notification from '../models/Notification.js';

const router = express.Router();

// @desc    Get projects for lead
// @route   GET /api/lead/projects
router.get('/projects', protect, authorize('lead'), async (req, res) => {
    try {
        const projects = await Project.find({ teamLead: req.user._id })
            .populate('teamMembers', 'name email phone')
            .populate('projectManager', 'name email');
        res.json(projects);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Get team members for a specific project
// @route   GET /api/lead/team/:projectId
router.get('/team/:projectId', protect, authorize('lead'), async (req, res) => {
    try {
        const project = await Project.findOne({
            _id: req.params.projectId,
            teamLead: req.user._id
        }).populate('teamMembers', 'name email phone role');

        if (!project) {
            return res.status(404).json({ message: 'Project not found or unauthorized' });
        }

        res.json(project.teamMembers);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Create a task (Lead only)
// @route   POST /api/lead/create-task
router.post('/create-task', protect, authorize('lead'), async (req, res) => {
    try {
        const { title, description, status, priority, assignedTo, projectId, dueDate } = req.body;

        // Verify the lead owns this project
        const project = await Project.findOne({ _id: projectId, teamLead: req.user._id });
        if (!project) {
            return res.status(403).json({ message: 'You can only create tasks for your projects' });
        }

        const task = await Task.create({
            title,
            description,
            status: status || 'todo',
            priority: priority || 'medium',
            assignedTo,
            project: projectId,
            dueDate,
            loggedHours: 0
        });

        // NOTIFICATION LOGIC
        if (assignedTo) {
            await Notification.create({
                recipient: assignedTo,
                message: `New Task Assigned: "${title}" (Due: ${new Date(dueDate).toLocaleDateString()})`,
                type: 'warning',
                relatedId: task._id
            });
        }

        res.status(201).json(task);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Assign a task to team member
// @route   POST /api/lead/assign-task
router.post('/assign-task', protect, authorize('lead'), async (req, res) => {
    try {
        const { taskId, userId } = req.body;

        const task = await Task.findById(taskId).populate('project');
        if (!task) {
            return res.status(404).json({ message: 'Task not found' });
        }

        // Verify the lead owns the project this task belongs to
        const project = await Project.findOne({ _id: task.project._id, teamLead: req.user._id });
        if (!project) {
            return res.status(403).json({ message: 'You can only assign tasks in your projects' });
        }

        task.assignedTo = userId;
        await task.save();

        // NOTIFICATION LOGIC
        await Notification.create({
            recipient: userId,
            message: `Task Re-assigned: "${task.title}"`,
            type: 'warning',
            relatedId: task._id
        });

        res.json(task);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

export default router;
