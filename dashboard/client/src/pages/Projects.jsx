import { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import Layout from '../components/Layout';
import { motion } from 'framer-motion';
import { FolderKanban, Clock, Users } from 'lucide-react';

import { useNotification } from '../context/NotificationContext';

const Projects = () => {
    const { user } = useAuth();
    const { addNotification } = useNotification();
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [editingProject, setEditingProject] = useState(null);
    const [formData, setFormData] = useState({ name: '', description: '', status: '', progress: 0 });
    const [message, setMessage] = useState('');

    useEffect(() => {
        const fetchProjects = async () => {
            try {
                const config = { headers: { Authorization: `Bearer ${user.token}` } };
                const { data } = await axios.get('http://localhost:5000/api/dashboard/data/projects', config);
                setProjects(data);
                setLoading(false);
            } catch (error) {
                console.error(error);
                setLoading(false);
            }
        };
        fetchProjects();
    }, [user]);

    const handleEdit = (p) => {
        setEditingProject(p);
        setFormData({ name: p.name, description: p.description, status: p.status, progress: p.progress });
        setMessage('');
    };

    const handleUpdate = async (e) => {
        e.preventDefault();
        try {
            const config = { headers: { Authorization: `Bearer ${user.token}` } };
            const { data } = await axios.put(`http://localhost:5000/api/admin/projects/${editingProject._id}`, formData, config);

            setProjects(projects.map(p => p._id === data._id ? data : p));
            setEditingProject(null);
            setProjects(projects.map(p => p._id === data._id ? data : p));
            setEditingProject(null);
            addNotification('success', "Project updated successfully");
        } catch (error) {
            console.error(error);
            addNotification('error', error.response?.data?.message || "Update failed");
        }
    };

    const container = {
        hidden: { opacity: 0 },
        show: { opacity: 1, transition: { staggerChildren: 0.1 } }
    };

    const item = {
        hidden: { opacity: 0, y: 20 },
        show: { opacity: 1, y: 0 }
    };

    if (loading) return <Layout><div style={{ padding: '2rem' }}>Loading Projects...</div></Layout>;

    return (
        <Layout>
            <motion.div variants={container} initial="hidden" animate="show">
                <h2 style={{ marginBottom: '2rem', fontSize: '1.5rem', fontWeight: 700 }}>All Projects</h2>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.5rem' }}>
                    {projects.map(p => (
                        <motion.div variants={item} key={p._id} className="card" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                                <div style={{ fontSize: '1.1rem', fontWeight: 700 }}>{p.name}</div>
                                <span className={`status-badge ${p.status}`}>{p.status}</span>
                            </div>
                            <p style={{ color: '#64748b', fontSize: '0.875rem', marginBottom: '1.5rem', flex: 1 }}>{p.description}</p>

                            <div style={{ marginBottom: '1rem' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', marginBottom: '0.5rem', fontWeight: 600 }}>
                                    <span>Progress</span>
                                    <span>{p.progress}%</span>
                                </div>
                                <div style={{ height: '8px', backgroundColor: '#f1f5f9', borderRadius: '4px', overflow: 'hidden' }}>
                                    <motion.div
                                        initial={{ width: 0 }}
                                        animate={{ width: `${p.progress}%` }}
                                        style={{ height: '100%', backgroundColor: '#6366f1', borderRadius: '4px' }}
                                    />
                                </div>
                            </div>

                            {/* RBAC: Only Admin or the Project Manager of the project can edit */}
                            {(user.role === 'admin' || (user.role === 'projectManager' && p.projectManager?._id === user._id)) && (
                                <button onClick={() => handleEdit(p)} className="btn" style={{ padding: '0.5rem', fontSize: '0.875rem', marginBottom: '1rem', background: 'transparent', border: '1px solid #6366f1', color: '#6366f1' }}>Edit Details</button>
                            )}

                            <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: '1rem', display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', color: '#64748b' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <Users size={16} />
                                    <span>{p.teamMembers.length} Members</span>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <Clock size={16} />
                                    <span>{new Date(p.dueDate).toLocaleDateString()}</span>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </motion.div>

            {/* Edit Project Modal */}
            {editingProject && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
                    <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="card" style={{ width: '500px', maxWidth: '90%' }}>
                        <h3 style={{ marginBottom: '1rem' }}>Edit Project</h3>
                        {message && <div style={{ color: 'red', marginBottom: '1rem' }}>{message}</div>}
                        <form onSubmit={handleUpdate} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            <div>
                                <label style={{ fontSize: '0.875rem', fontWeight: 600 }}>Project Name</label>
                                <input type="text" className="form-control" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} />
                            </div>
                            <div>
                                <label style={{ fontSize: '0.875rem', fontWeight: 600 }}>Description</label>
                                <textarea className="form-control" rows="3" value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} />
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                <div>
                                    <label style={{ fontSize: '0.875rem', fontWeight: 600 }}>Status</label>
                                    <select className="form-control" value={formData.status} onChange={e => setFormData({ ...formData, status: e.target.value })}>
                                        <option value="active">Active</option>
                                        <option value="completed">Completed</option>
                                        <option value="on_hold">On Hold</option>
                                    </select>
                                </div>
                                <div>
                                    <label style={{ fontSize: '0.875rem', fontWeight: 600 }}>Progress (%)</label>
                                    <input type="number" min="0" max="100" className="form-control" value={formData.progress} onChange={e => setFormData({ ...formData, progress: parseInt(e.target.value) })} />
                                </div>
                            </div>
                            <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Save Changes</button>
                                <button type="button" className="btn" style={{ flex: 1, background: '#f1f5f9', color: '#64748b' }} onClick={() => setEditingProject(null)}>Cancel</button>
                            </div>
                        </form>
                    </motion.div>
                </div>
            )}
        </Layout>
    );
};

export default Projects;
