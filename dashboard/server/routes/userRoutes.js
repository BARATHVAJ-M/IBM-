import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import User from '../models/User.js';
import Task from '../models/Task.js';
import jwt from 'jsonwebtoken';

const router = express.Router();

// @desc    Update user profile
// @route   PUT /api/user/profile
router.put('/profile', protect, async (req, res) => {
    try {
        const user = await User.findById(req.user._id);

        if (user) {
            user.name = req.body.name || user.name;
            user.email = req.body.email || user.email;
            user.phone = req.body.phone || user.phone;

            if (req.body.password && req.body.password.trim() !== '') {
                user.password = req.body.password;
            }

            const updatedUser = await user.save();

            // Generate new token with updated info
            const token = jwt.sign(
                { id: updatedUser._id, role: updatedUser.role, name: updatedUser.name },
                process.env.JWT_SECRET,
                { expiresIn: '30d' }
            );

            res.json({
                _id: updatedUser._id,
                name: updatedUser.name,
                email: updatedUser.email,
                role: updatedUser.role,
                phone: updatedUser.phone,
                token
            });
        } else {
            res.status(404).json({ message: 'User not found' });
        }
    } catch (error) {
        console.error("Profile Update Error:", error);
        res.status(500).json({ message: error.message || 'Server Error' });
    }
});

// @desc    Get user's tasks
// @route   GET /api/user/tasks
router.get('/tasks', protect, async (req, res) => {
    try {
        const tasks = await Task.find({ assignedTo: req.user._id })
            .populate('project', 'name')
            .sort({ dueDate: 1 });
        res.json(tasks);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Log hours for a task
// @route   PUT /api/user/tasks/:id/log-hours
router.put('/tasks/:id/log-hours', protect, async (req, res) => {
    try {
        const { loggedHours } = req.body;
        const task = await Task.findOne({ _id: req.params.id, assignedTo: req.user._id });

        if (task) {
            task.loggedHours = loggedHours;
            const updatedTask = await task.save();
            res.json(updatedTask);
        } else {
            res.status(404).json({ message: 'Task not found or not assigned to you' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

export default router;
