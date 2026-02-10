import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import User from './models/User.js';
import Project from './models/Project.js';
import Task from './models/Task.js';
import connectDB from './config/db.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const importData = async () => {
    try {
        await connectDB();
        console.log('Starting data import... using strict validation');

        await User.deleteMany();
        await Project.deleteMany();
        await Task.deleteMany();
        console.log('Cleared existing data...');

        // 1. Import Users
        const usersPath = path.join(__dirname, 'data', 'users.json');
        if (!fs.existsSync(usersPath)) throw new Error(`File not found: ${usersPath}`);
        const usersJSON = JSON.parse(fs.readFileSync(usersPath, 'utf-8'));

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash('123456', salt);

        const usersWithPassword = usersJSON.map(user => ({
            ...user,
            password: hashedPassword
        }));

        const createdUsers = await User.insertMany(usersWithPassword);
        console.log(`Imported ${createdUsers.length} Users`);

        const userMap = {};
        createdUsers.forEach(user => {
            userMap[user.email] = user._id;
        });

        // 2. Import Projects
        const projectsPath = path.join(__dirname, 'data', 'projects.json');
        const projectsJSON = JSON.parse(fs.readFileSync(projectsPath, 'utf-8'));

        const projectsWithIds = projectsJSON.map(project => {
            const pmId = userMap[project.projectManager];
            const leadId = userMap[project.teamLead];

            // STRICT VALIDATION
            if (!pmId) throw new Error(`PM not found: ${project.projectManager} in project "${project.name}"`);
            if (!leadId) throw new Error(`Lead not found: ${project.teamLead} in project "${project.name}"`);

            const memberIds = project.teamMembers.map(email => {
                const id = userMap[email];
                if (!id) console.log(`WARNING: Member not found: ${email}`);
                return id;
            }).filter(id => id);

            if (project.daysDueFromNow === undefined) throw new Error(`daysDueFromNow missing in project ${project.name}`);

            const dueDate = new Date();
            dueDate.setDate(dueDate.getDate() + project.daysDueFromNow);
            if (isNaN(dueDate.getTime())) throw new Error(`Invalid Date for project ${project.name}`);

            return {
                ...project,
                projectManager: pmId,
                teamLead: leadId,
                teamMembers: memberIds,
                dueDate: dueDate
            };
        });

        let createdProjects;
        try {
            createdProjects = await Project.insertMany(projectsWithIds);
            console.log(`Imported ${createdProjects.length} Projects`);
        } catch (err) {
            console.log('Error inserting projects (FULL):');
            console.dir(err, { depth: null });
            process.exit(1);
        }

        const projectMap = {};
        createdProjects.forEach(project => {
            projectMap[project.name] = project._id;
        });

        // 3. Import Tasks
        const tasksPath = path.join(__dirname, 'data', 'tasks.json');
        const tasksJSON = JSON.parse(fs.readFileSync(tasksPath, 'utf-8'));

        const tasksWithIds = tasksJSON.map(task => {
            const projectId = projectMap[task.project];
            const assigneeId = userMap[task.assignedTo];

            if (!projectId) throw new Error(`Project not found: ${task.project} for task "${task.title}"`);
            if (!assigneeId) console.log(`WARNING: Assignee not found: ${task.assignedTo}`);

            const dueDate = new Date();
            dueDate.setDate(dueDate.getDate() + task.daysDueFromNow);

            return {
                ...task,
                project: projectId,
                assignedTo: assigneeId,
                dueDate: dueDate
            };
        });

        try {
            await Task.insertMany(tasksWithIds);
            console.log(`Imported ${tasksWithIds.length} Tasks`);
        } catch (err) {
            console.log('Error inserting tasks (FULL):');
            console.dir(err, { depth: null });
            process.exit(1);
        }

        console.log('✅ Data Imported Successfully!');
        process.exit();
    } catch (error) {
        console.log(`Error: ${error.message}`);
        if (error.stack) console.log(error.stack);
        process.exit(1);
    }
};

importData();
