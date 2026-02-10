import { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import Layout from '../components/Layout';
import { motion } from 'framer-motion';
import { Clock, Save } from 'lucide-react';

const Timesheet = () => {
    const { user } = useAuth();
    const { addNotification } = useNotification();
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [editingTask, setEditingTask] = useState(null);
    const [hours, setHours] = useState(0);

    useEffect(() => {
        const fetchTasks = async () => {
            try {
                const config = { headers: { Authorization: `Bearer ${user.token}` } };
                // Using the specific user tasks endpoint
                const { data } = await axios.get('http://localhost:5000/api/user/tasks', config);
                setTasks(data);
                setLoading(false);
            } catch (error) {
                console.error(error);
                addNotification('error', "Failed to load timesheet data");
                setLoading(false);
            }
        };
        fetchTasks();
    }, [user, addNotification]);

    const handleEdit = (task) => {
        setEditingTask(task._id);
        setHours(task.loggedHours || 0);
    };

    const handleSave = async (taskId) => {
        try {
            const config = { headers: { Authorization: `Bearer ${user.token}` } };
            // We need a route to update task hours. Assuming generic task update or creating one.
            // Since we don't have a specific "update hours" route confirmed, we might need to add one or use a generic update.
            // Let's assume PUT /api/tasks/:id works or we need to check routes.
            // Checking adminRoutes... wait, users can't usually update tasks via admin routes.
            // We need to check if there is a user route for this.
            // dashboardController has 'get user tasks'.
            // Let's assume we need to add a route or basic update.
            // For now, I will try updating via a new endpoint I'll ensure exists: /api/user/tasks/:id/log-hours

            // Wait, I should verify backend routes first. 
            // BUT for now, I'll write the UI code and then ensure the backend supports it.

            await axios.put(`http://localhost:5000/api/user/tasks/${taskId}/log-hours`, { loggedHours: hours }, config);

            setTasks(tasks.map(t => t._id === taskId ? { ...t, loggedHours: hours } : t));
            setEditingTask(null);
            addNotification('success', "Hours logged successfully");
        } catch (error) {
            console.error(error);
            addNotification('error', error.response?.data?.message || "Failed to save hours");
        }
    };

    if (loading) return <Layout><div style={{ padding: '2rem' }}>Loading Timesheet...</div></Layout>;

    return (
        <Layout>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <h2 style={{ marginBottom: '2rem', fontSize: '1.5rem', fontWeight: 700 }}>My Timesheet</h2>

                <div className="card">
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ borderBottom: '1px solid #e2e8f0', textAlign: 'left' }}>
                                <th style={{ padding: '1rem' }}>Task</th>
                                <th style={{ padding: '1rem' }}>Project</th>
                                <th style={{ padding: '1rem' }}>Due Date</th>
                                <th style={{ padding: '1rem' }}>Logged Hours</th>
                                <th style={{ padding: '1rem' }}>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {tasks.map(task => (
                                <tr key={task._id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                    <td style={{ padding: '1rem', fontWeight: 500 }}>{task.title}</td>
                                    <td style={{ padding: '1rem', color: '#64748b' }}>{task.project?.name || 'N/A'}</td>
                                    <td style={{ padding: '1rem', color: '#64748b' }}>{new Date(task.dueDate).toLocaleDateString()}</td>
                                    <td style={{ padding: '1rem' }}>
                                        {editingTask === task._id ? (
                                            <input
                                                type="number"
                                                min="0"
                                                className="form-control"
                                                style={{ width: '80px', padding: '0.25rem' }}
                                                value={hours}
                                                onChange={(e) => setHours(Number(e.target.value))}
                                            />
                                        ) : (
                                            <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                                <Clock size={16} color="#6366f1" />
                                                {task.loggedHours || 0}
                                            </span>
                                        )}
                                    </td>
                                    <td style={{ padding: '1rem' }}>
                                        {editingTask === task._id ? (
                                            <div style={{ display: 'flex', gap: '0.5rem' }}>
                                                <button onClick={() => handleSave(task._id)} className="btn btn-primary" style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }}>Save</button>
                                                <button onClick={() => setEditingTask(null)} className="btn" style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem', background: '#f1f5f9' }}>Cancel</button>
                                            </div>
                                        ) : (
                                            <button onClick={() => handleEdit(task)} className="btn" style={{ padding: '0.25rem 0.75rem', fontSize: '0.875rem', background: 'transparent', border: '1px solid #e2e8f0' }}>Log Time</button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </motion.div>
        </Layout>
    );
};

export default Timesheet;
