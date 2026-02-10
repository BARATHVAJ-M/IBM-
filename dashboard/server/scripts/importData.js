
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

const importData = async () => {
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
            const filePath = path.join(backupDir, `${col.name}.json`);
            if (fs.existsSync(filePath)) {
                const data = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
                // Optional: Clear existing data
                // await col.model.deleteMany({});

                if (data.length > 0) {
                    await col.model.insertMany(data);
                    console.log(`Imported ${data.length} ${col.name} from ${filePath}`);
                } else {
                    console.log(`Skipping ${col.name} (No data)`);
                }
            } else {
                console.warn(`File not found: ${filePath}`);
            }
        }

        console.log(`\n✅ Import completed successfully.`);
        process.exit(0);
    } catch (error) {
        console.error('Import failed:', error);
        process.exit(1);
    }
};

importData();
