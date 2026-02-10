import { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import Layout from '../components/Layout';
import { motion } from 'framer-motion';

import { useNotification } from '../context/NotificationContext';

const Users = () => {
    const { user } = useAuth();
    const { addNotification } = useNotification();
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [editingUser, setEditingUser] = useState(null);
    const [formData, setFormData] = useState({ name: '', email: '', role: '' });
    const [message, setMessage] = useState('');

    useEffect(() => {
        const fetchUsers = async () => {
            try {
                const config = { headers: { Authorization: `Bearer ${user.token}` } };
                const { data } = await axios.get('http://localhost:5000/api/dashboard/data/users', config);
                setUsers(data);
                setLoading(false);
            } catch (error) {
                console.error(error);
                setLoading(false);
            }
        };
        fetchUsers();
    }, [user]);

    const handleEdit = (u) => {
        setEditingUser(u);
        setFormData({ name: u.name, email: u.email, role: u.role });
        setMessage('');
    };

    const handleUpdate = async (e) => {
        e.preventDefault();
        try {
            const config = { headers: { Authorization: `Bearer ${user.token}` } };
            // Check if admin route (for editing others)
            const { data } = await axios.put(`http://localhost:5000/api/admin/users/${editingUser._id}`, formData, config);

            // Update local state
            setUsers(users.map(u => u._id === data._id ? data : u));
            setEditingUser(null);
            addNotification('success', "User updated successfully");
        } catch (error) {
            console.error(error);
            addNotification('error', error.response?.data?.message || "Update failed");
        }
    };

    if (loading) return <Layout><div style={{ padding: '2rem' }}>Loading Users...</div></Layout>;

    return (
        <Layout>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <h2 style={{ marginBottom: '2rem', fontSize: '1.5rem', fontWeight: 700 }}>User Management</h2>
                <div className="card" style={{ padding: '0', overflow: 'hidden' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                        <thead style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                            <tr>
                                <th style={{ padding: '1rem', fontSize: '0.875rem', color: '#64748b', fontWeight: 600 }}>Name</th>
                                <th style={{ padding: '1rem', fontSize: '0.875rem', color: '#64748b', fontWeight: 600 }}>Email</th>
                                <th style={{ padding: '1rem', fontSize: '0.875rem', color: '#64748b', fontWeight: 600 }}>Role</th>
                                <th style={{ padding: '1rem', fontSize: '0.875rem', color: '#64748b', fontWeight: 600 }}>Status</th>
                                <th style={{ padding: '1rem', fontSize: '0.875rem', color: '#64748b', fontWeight: 600 }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.map((u, i) => (
                                <motion.tr
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ delay: i * 0.05 }}
                                    key={u._id}
                                    style={{ borderBottom: '1px solid #f1f5f9' }}
                                >
                                    <td style={{ padding: '1rem', fontWeight: 500 }}>{u.name}</td>
                                    <td style={{ padding: '1rem', color: '#64748b' }}>{u.email}</td>
                                    <td style={{ padding: '1rem' }}>
                                        <span style={{ textTransform: 'capitalize', fontSize: '0.875rem', padding: '0.25rem 0.75rem', borderRadius: '1rem', background: '#e0e7ff', color: '#4338ca', fontWeight: 600 }}>
                                            {u.role.replace('_', ' ')}
                                        </span>
                                    </td>
                                    <td style={{ padding: '1rem' }}>
                                        <span style={{ fontSize: '0.875rem', color: '#10b981', fontWeight: 600 }}>Active</span>
                                    </td>
                                    <td style={{ padding: '1rem' }}>
                                        {user.role === 'admin' && (
                                            <button onClick={() => handleEdit(u)} style={{ color: '#6366f1', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600 }}>Edit</button>
                                        )}
                                    </td>
                                </motion.tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </motion.div>

            {/* Edit User Modal */}
            {editingUser && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
                    <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="card" style={{ width: '400px', maxWidth: '90%' }}>
                        <h3 style={{ marginBottom: '1rem' }}>Edit User</h3>
                        {message && <div style={{ color: 'red', marginBottom: '1rem' }}>{message}</div>}
                        <form onSubmit={handleUpdate} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            <div>
                                <label style={{ fontSize: '0.875rem', fontWeight: 600 }}>Name</label>
                                <input type="text" className="form-control" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} />
                            </div>
                            <div>
                                <label style={{ fontSize: '0.875rem', fontWeight: 600 }}>Email</label>
                                <input type="email" className="form-control" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} />
                            </div>
                            <div>
                                <label style={{ fontSize: '0.875rem', fontWeight: 600 }}>Role</label>
                                <select className="form-control" value={formData.role} onChange={e => setFormData({ ...formData, role: e.target.value })}>
                                    <option value="user">User</option>
                                    <option value="lead">Team Lead</option>
                                    <option value="projectManager">Project Manager</option>
                                    <option value="admin">Admin</option>
                                </select>
                            </div>
                            <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Save</button>
                                <button type="button" className="btn" style={{ flex: 1, background: '#f1f5f9', color: '#64748b' }} onClick={() => setEditingUser(null)}>Cancel</button>
                            </div>
                        </form>
                    </motion.div>
                </div>
            )}
        </Layout>
    );
};

export default Users;
