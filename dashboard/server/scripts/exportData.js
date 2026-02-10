
import mongoose from 'mongoose';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';

// Models
import User from '../models/User.js';
import Project from '../models/Project.js';
import Task from '../models/Task.js';
import Notification from '../models/Notification.js';
import Timesheet from '../models/Timesheet.js';

// Setup paths
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '../.env') });

const backupDir = path.join(process.env.USERPROFILE || process.env.HOME, 'Desktop', 'mongo_backup');

if (!fs.existsSync(backupDir)) {
    fs.mkdirSync(backupDir, { recursive: true });
}

const exportData = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to MongoDB...');

        const collections = [
            { name: 'users', model: User },
            { name: 'projects', model: Project },
            { name: 'tasks', model: Task },
            { name: 'notifications', model: Notification },
            { name: 'timesheets', model: Timesheet }
        ];

        for (const col of collections) {
            const data = await col.model.find({});
            const filePath = path.join(backupDir, `${col.name}.json`);
            fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
            console.log(`Exported ${data.length} ${col.name} to ${filePath}`);
        }

        console.log(`\n✅ Backup completed successfully to: ${backupDir}`);
        process.exit(0);
    } catch (error) {
        console.error('Export failed:', error);
        process.exit(1);
    }
};

exportData();
