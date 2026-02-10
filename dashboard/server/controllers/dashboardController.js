import User from '../models/User.js';
import Project from '../models/Project.js';
import Task from '../models/Task.js';
import Timesheet from '../models/Timesheet.js';

// @desc    Get dashboard data
// @route   GET /api/dashboard
// @access  Private
const getDashboardData = async (req, res) => {
    if (!req.user) return res.status(401).json({ message: 'Not authorized' });
    const { role, _id } = req.user;

    try {
        let data = {};

        if (role === 'admin') {
            const totalProjects = await Project.countDocuments();
            const activeProjects = await Project.countDocuments({ status: 'active' });
            const completedProjects = await Project.countDocuments({ status: 'completed' });
            const totalUsers = await User.countDocuments();

            // Calculate Project Health (simplified: % of active projects without overdue tasks)
            const activeProjs = await Project.find({ status: 'active' });
            let healthyCount = 0;
            for (const p of activeProjs) {
                const overdue = await Task.countDocuments({ project: p._id, dueDate: { $lt: new Date() }, status: { $ne: 'done' } });
                if (overdue === 0) healthyCount++;
            }
            const healthPercentage = totalProjects > 0 ? Math.round((healthyCount / (activeProjects || 1)) * 100) : 100;

            data = { totalProjects, activeProjects, completedProjects, totalUsers, projectHealth: `${healthPercentage}%` };
        } else if (role === 'projectManager') {
            const projects = await Project.find({ projectManager: _id });
            const totalProgress = projects.reduce((acc, curr) => acc + curr.progress, 0) / (projects.length || 1);
            const overdueTasks = await Task.countDocuments({ project: { $in: projects.map(p => p._id) }, dueDate: { $lt: new Date() }, status: { $ne: 'done' } });

            // Milestones Status
            let pendingMilestones = 0;
            let completedMilestones = 0;
            projects.forEach(p => {
                if (p.milestones) {
                    p.milestones.forEach(m => {
                        if (m.status === 'completed') completedMilestones++;
                        else pendingMilestones++;
                    });
                }
            });

            // Team Workload (Avg tasks per member)
            const teamIds = new Set();
            projects.forEach(p => p.teamMembers.forEach(m => teamIds.add(m.toString())));
            const totalTeamTasks = await Task.countDocuments({ project: { $in: projects.map(p => p._id) } });
            const avgWorkload = teamIds.size > 0 ? (totalTeamTasks / teamIds.size).toFixed(1) : 0;

            data = { projects, projectProgress: Math.round(totalProgress), overdueTasks, milestonesStatus: { pending: pendingMilestones, completed: completedMilestones }, teamWorkload: `${avgWorkload} tasks/member` };
        } else if (role === 'lead') {
            // Fetch projects where user is Team Lead
            const projects = await Project.find({ teamLead: _id }).populate('teamMembers');
            const projectIds = projects.map(p => p._id);

            // All tasks in these projects
            const teamTasks = await Task.countDocuments({ project: { $in: projectIds } });

            // Pending Approvals: Tasks in review + Pending Timesheets
            const pendingTaskApprovals = await Task.countDocuments({ project: { $in: projectIds }, status: 'review' });
            const pendingTimesheetApprovals = await Timesheet.countDocuments({ project: { $in: projectIds }, status: 'pending' });

            // Sprint/Phase Progress (Mocked as we don't have explicit Sprints yet, usage average project progress)
            const avgProgress = projects.reduce((acc, curr) => acc + curr.progress, 0) / (projects.length || 1);

            data = { teamTasks, pendingApprovals: pendingTaskApprovals + pendingTimesheetApprovals, sprintProgress: Math.round(avgProgress), projects };
        } else if (role === 'user') {
            const myTasks = await Task.find({ assignedTo: _id });
            const loggedHours = myTasks.reduce((acc, curr) => acc + curr.loggedHours, 0);
            const upcomingDeadlines = await Task.countDocuments({ assignedTo: _id, status: { $ne: 'done' }, dueDate: { $gte: new Date(), $lte: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) } });
            data = { myTasks, loggedHours, upcomingDeadlines };
        }

        res.json(data);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getAllProjects = async (req, res) => {
    try {
        let projects;
        if (req.user.role === 'admin') {
            projects = await Project.find()
                .populate('teamMembers', 'name email')
                .populate('projectManager', 'name')
                .populate('teamLead', 'name');
        } else if (req.user.role === 'projectManager') {
            projects = await Project.find({ projectManager: req.user._id })
                .populate('teamMembers', 'name email')
                .populate('teamLead', 'name');
        } else if (req.user.role === 'lead') {
            projects = await Project.find({ teamLead: req.user._id })
                .populate('teamMembers', 'name email')
                .populate('projectManager', 'name');
        } else {
            projects = await Project.find({ teamMembers: req.user._id })
                .populate('teamMembers', 'name email')
                .populate('projectManager', 'name');
        }
        res.json(projects);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getAllUsers = async (req, res) => {
    try {
        let users;
        // Logic for Data Interconnectivity
        if (req.user.role === 'admin') {
            users = await User.find().select('-password');
        } else if (req.user.role === 'projectManager') {
            const projects = await Project.find({ projectManager: req.user._id });
            const teamIds = new Set();
            projects.forEach(p => {
                if (p.teamLead) teamIds.add(p.teamLead.toString());
                p.teamMembers.forEach(m => teamIds.add(m.toString()));
            });
            users = await User.find({ _id: { $in: Array.from(teamIds) } }).select('-password');
        } else if (req.user.role === 'lead') {
            const projects = await Project.find({ teamLead: req.user._id });
            const memberIds = new Set();
            projects.forEach(p => {
                p.teamMembers.forEach(m => memberIds.add(m.toString()));
            });
            users = await User.find({ _id: { $in: Array.from(memberIds) } }).select('-password');
        } else {
            // User sees their team mates
            const projects = await Project.find({ teamMembers: req.user._id });
            const memberIds = new Set();
            projects.forEach(p => {
                if (p.projectManager) memberIds.add(p.projectManager.toString());
                if (p.teamLead) memberIds.add(p.teamLead.toString());
                p.teamMembers.forEach(m => memberIds.add(m.toString()));
            });
            users = await User.find({ _id: { $in: Array.from(memberIds) } }).select('-password');
        }
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getTeamMembers = async (req, res) => {
    try {
        // Return users with role 'user' or 'lead'
        const users = await User.find({ role: { $in: ['user', 'lead'] } }).select('-password');
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export { getDashboardData, getAllProjects, getAllUsers, getTeamMembers };
