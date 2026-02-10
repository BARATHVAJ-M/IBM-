import mongoose from 'mongoose';

const projectSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
    },
    description: String,
    status: {
        type: String,
        enum: ['active', 'completed', 'on_hold'],
        default: 'active',
    },
    progress: {
        type: Number,
        default: 0,
    },
    milestones: [{
        name: String,
        status: {
            type: String,
            enum: ['pending', 'completed'],
            default: 'pending'
        },
        dueDate: Date
    }],
    dueDate: Date,
    teamMembers: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }],
    projectManager: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    teamLead: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
}, {
    timestamps: true,
});

const Project = mongoose.model('Project', projectSchema);

export default Project;
