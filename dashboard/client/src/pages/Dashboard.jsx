import { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import Layout from '../components/Layout';
import { BarChart as LucideBarChart, Activity, Users, CheckCircle, AlertCircle, Clock, CheckSquare, FolderKanban, TrendingUp, DollarSign } from 'lucide-react';
import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const Dashboard = () => {
    const { user } = useAuth();
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const config = {
                    headers: { Authorization: `Bearer ${user.token}` },
                };
                const { data } = await axios.get('http://localhost:5000/api/dashboard', config);
                setData(data);
                setLoading(false);
            } catch (error) {
                console.error("Dashboard Fetch Error:", error);
                if (error.response && error.response.status === 401) {
                    // Redirect to login if token is invalid
                    window.location.href = '/login';
                }
                setLoading(false);
            }
        };

        if (user) {
            fetchData();
        }
    }, [user]);

    if (loading) return (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: '#f8fafc' }}>
            <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                style={{ width: '40px', height: '40px', border: '4px solid #e2e8f0', borderTopColor: '#6366f1', borderRadius: '50%' }}
            />
        </div>
    );

    if (!data) return (
        <Layout>
            <div style={{ padding: '2rem', textAlign: 'center', color: '#ef4444' }}>
                <h3>Failed to load dashboard data.</h3>
                <p>Please check your connection or try again later.</p>
            </div>
        </Layout>
    );

    const container = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1
            }
        }
    };

    const item = {
        hidden: { opacity: 0, y: 20 },
        show: { opacity: 1, y: 0 }
    };

    const StatCard = ({ label, value, icon, color, delay }) => (
        <motion.div variants={item} className="stat-card" style={{ color: color }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                <div>
                    <div className="stat-label">{label}</div>
                    <div className="stat-value">{value}</div>
                </div>
                <div style={{ padding: '0.75rem', borderRadius: '1rem', backgroundColor: `${color}15`, color: color }}>
                    {icon}
                </div>
            </div>
            {/* Mock Trend Line */}
            <div style={{ marginTop: '1rem', height: '4px', background: '#f1f5f9', borderRadius: '2px', overflow: 'hidden' }}>
                <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: '70%' }}
                    transition={{ duration: 1, delay: 0.5 }}
                    style={{ height: '100%', background: color }}
                />
            </div>
            <div style={{ marginTop: '0.5rem', fontSize: '0.75rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                <TrendingUp size={14} color="#10b981" />
                <span style={{ color: '#10b981', fontWeight: 600 }}>+12%</span> from last month
            </div>
        </motion.div>
    );

    const renderContent = () => {
        switch (user.role) {
            case 'admin':
                return (
                    <>
                        <motion.div variants={container} initial="hidden" animate="show" className="stat-grid">
                            <StatCard label="Total Projects" value={data.totalProjects} icon={<FolderKanban size={24} />} color="#6366f1" />
                            <StatCard label="Active/Completed" value={`${data.activeProjects} / ${data.completedProjects}`} icon={<Activity size={24} />} color="#10b981" />
                            <StatCard label="Organization Users" value={data.totalUsers} icon={<Users size={24} />} color="#f59e0b" />
                            <StatCard label="Overall Project Health" value={data.projectHealth} icon={<CheckCircle size={24} />} color="#06b6d4" />
                        </motion.div>
                        {/* Charts Section */}
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '2rem', marginTop: '2rem' }}>
                            <motion.div
                                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
                                className="card"
                                style={{ height: '400px', display: 'flex', flexDirection: 'column' }}
                            >
                                <h3 style={{ marginBottom: '1.5rem', fontSize: '1.1rem', fontWeight: 700 }}>Project Status Overview</h3>
                                <div style={{ flex: 1 }}>
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart data={[
                                            { name: 'Active', value: data.activeProjects || 8 },
                                            { name: 'Completed', value: data.completedProjects || 5 },
                                            { name: 'On Hold', value: 2 },
                                            { name: 'Planned', value: 3 }
                                        ]}>
                                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8' }} />
                                            <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8' }} />
                                            <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: '0.5rem', border: 'none', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }} />
                                            <Bar dataKey="value" fill="#6366f1" radius={[4, 4, 0, 0]} barSize={40} />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            </motion.div>

                            <motion.div
                                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
                                className="card"
                                style={{ height: '400px', display: 'flex', flexDirection: 'column' }}
                            >
                                <h3 style={{ marginBottom: '1.5rem', fontSize: '1.1rem', fontWeight: 700 }}>Task Distribution</h3>
                                <div style={{ flex: 1 }}>
                                    <ResponsiveContainer width="100%" height="100%">
                                        <PieChart>
                                            <Pie
                                                data={[
                                                    { name: 'To Do', value: 10 },
                                                    { name: 'In Progress', value: 15 },
                                                    { name: 'Review', value: 8 },
                                                    { name: 'Done', value: 12 }
                                                ]}
                                                innerRadius={60}
                                                outerRadius={100}
                                                paddingAngle={5}
                                                dataKey="value"
                                            >
                                                {['#e2e8f0', '#6366f1', '#a855f7', '#10b981'].map((color, index) => (
                                                    <Cell key={`cell-${index}`} fill={color} />
                                                ))}
                                            </Pie>
                                            <Tooltip contentStyle={{ borderRadius: '0.5rem', border: 'none', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }} />
                                        </PieChart>
                                    </ResponsiveContainer>
                                    <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', marginTop: '1rem', fontSize: '0.875rem', color: '#64748b' }}>
                                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}><span style={{ width: 8, height: 8, borderRadius: '50%', background: '#e2e8f0' }}></span> To Do</span>
                                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}><span style={{ width: 8, height: 8, borderRadius: '50%', background: '#6366f1' }}></span> Progress</span>
                                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}><span style={{ width: 8, height: 8, borderRadius: '50%', background: '#a855f7' }}></span> Review</span>
                                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}><span style={{ width: 8, height: 8, borderRadius: '50%', background: '#10b981' }}></span> Done</span>
                                    </div>
                                </div>
                            </motion.div>
                        </div>
                    </>
                );
            case 'projectManager':
                return (
                    <>
                        <motion.div variants={container} initial="hidden" animate="show" className="stat-grid">
                            <StatCard label="Project Progress" value={`${Math.round(data.projectProgress)}%`} icon={<LucideBarChart size={24} />} color="#6366f1" />
                            <StatCard label="Overdue Tasks" value={data.overdueTasks} icon={<AlertCircle size={24} />} color="#ef4444" />
                            <StatCard label="Milestones Status" value={`${data.milestonesStatus?.completed}/${data.milestonesStatus?.pending}`} icon={<Activity size={24} />} color="#f59e0b" />
                            <StatCard label="Team Workload" value={data.teamWorkload} icon={<Users size={24} />} color="#06b6d4" />
                        </motion.div>
                        {/* Charts Section for PM */}
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '2rem', marginTop: '2rem', marginBottom: '2rem' }}>
                            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card" style={{ height: '400px', display: 'flex', flexDirection: 'column' }}>
                                <h3 style={{ marginBottom: '1.5rem', fontSize: '1.1rem', fontWeight: 700 }}>Project Status</h3>
                                <div style={{ flex: 1 }}>
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart data={data.projects || []}>
                                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8' }} />
                                            <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8' }} />
                                            <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: '0.5rem', border: 'none' }} />
                                            <Bar dataKey="progress" fill="#6366f1" radius={[4, 4, 0, 0]} barSize={40} />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            </motion.div>
                            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card" style={{ height: '400px', display: 'flex', flexDirection: 'column' }}>
                                <h3 style={{ marginBottom: '1.5rem', fontSize: '1.1rem', fontWeight: 700 }}>Milestone Overview</h3>
                                <div style={{ flex: 1 }}>
                                    <ResponsiveContainer width="100%" height="100%">
                                        <PieChart>
                                            <Pie
                                                data={[
                                                    { name: 'Pending', value: data.milestonesStatus?.pending || 0 },
                                                    { name: 'Completed', value: data.milestonesStatus?.completed || 0 }
                                                ]}
                                                innerRadius={60}
                                                outerRadius={100}
                                                paddingAngle={5}
                                                dataKey="value"
                                            >
                                                {['#f59e0b', '#10b981'].map((color, index) => <Cell key={`cell-${index}`} fill={color} />)}
                                            </Pie>
                                            <Tooltip />
                                        </PieChart>
                                    </ResponsiveContainer>
                                    <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', marginTop: '1rem', fontSize: '0.875rem', color: '#64748b' }}>
                                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}><span style={{ width: 8, height: 8, borderRadius: '50%', background: '#f59e0b' }}></span> Pending</span>
                                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}><span style={{ width: 8, height: 8, borderRadius: '50%', background: '#10b981' }}></span> Completed</span>
                                    </div>
                                </div>
                            </motion.div>
                        </div>
                        <motion.h3 initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ marginBottom: '1.5rem' }}>Active Projects</motion.h3>
                        <motion.div variants={container} initial="hidden" animate="show" style={{ display: 'grid', gap: '1rem' }}>
                            {data.projects.map(p => (
                                <motion.div variants={item} key={p._id} className="card" style={{ marginBottom: 0 }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                                        <div>
                                            <div style={{ fontWeight: 700, fontSize: '1.1rem' }}>{p.name}</div>
                                            <div style={{ fontSize: '0.875rem', color: '#64748b' }}>Due: {new Date(p.dueDate).toLocaleDateString()}</div>
                                        </div>
                                        <span className={`status-badge ${p.status}`}>{p.status}</span>
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                        <div style={{ flex: 1, height: '8px', backgroundColor: '#f1f5f9', borderRadius: '4px', overflow: 'hidden' }}>
                                            <motion.div
                                                initial={{ width: 0 }}
                                                animate={{ width: `${p.progress}%` }}
                                                transition={{ duration: 1, ease: "easeOut" }}
                                                style={{ height: '100%', backgroundColor: '#6366f1', borderRadius: '4px' }}
                                            />
                                        </div>
                                        <span style={{ fontWeight: 600, color: '#64748b' }}>{p.progress}%</span>
                                    </div>
                                </motion.div>
                            ))}
                        </motion.div>
                    </>
                );
            case 'lead':
                return (
                    <>
                        <motion.div variants={container} initial="hidden" animate="show" className="stat-grid">
                            <StatCard label="Team Tasks Overview" value={data.teamTasks} icon={<CheckCircle size={24} />} color="#6366f1" />
                            <StatCard label="Pending Approvals" value={data.pendingApprovals} icon={<Clock size={24} />} color="#f59e0b" />
                            <StatCard label="Sprint/Phase Progress" value={`${data.sprintProgress}%`} icon={<Activity size={24} />} color="#10b981" />
                            <StatCard label="Team Members" value={data.teamMembersCount || 0} icon={<Users size={24} />} color="#06b6d4" />
                        </motion.div>

                        {/* Charts for Lead */}
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '2rem', marginTop: '2rem', marginBottom: '2rem' }}>
                            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card" style={{ height: '400px', display: 'flex', flexDirection: 'column' }}>
                                <h3 style={{ marginBottom: '1.5rem', fontSize: '1.1rem', fontWeight: 700 }}>Team Task Status</h3>
                                <div style={{ flex: 1 }}>
                                    <ResponsiveContainer width="100%" height="100%">
                                        <PieChart>
                                            <Pie
                                                data={[
                                                    { name: 'Pending Review', value: data.pendingApprovals || 0 },
                                                    { name: 'Assigned', value: (data.teamTasks || 0) - (data.pendingApprovals || 0) }
                                                ]}
                                                innerRadius={60}
                                                outerRadius={100}
                                                paddingAngle={5}
                                                dataKey="value"
                                            >
                                                {['#f59e0b', '#6366f1'].map((color, index) => <Cell key={`cell-${index}`} fill={color} />)}
                                            </Pie>
                                            <Tooltip />
                                        </PieChart>
                                    </ResponsiveContainer>
                                    <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', marginTop: '1rem', fontSize: '0.875rem', color: '#64748b' }}>
                                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}><span style={{ width: 8, height: 8, borderRadius: '50%', background: '#f59e0b' }}></span> Review</span>
                                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}><span style={{ width: 8, height: 8, borderRadius: '50%', background: '#6366f1' }}></span> Assigned</span>
                                    </div>
                                </div>
                            </motion.div>
                        </div>
                        <motion.h3 initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ marginBottom: '1.5rem' }}>My Projects</motion.h3>
                        <motion.div variants={container} initial="hidden" animate="show" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.5rem' }}>
                            {data.projects && data.projects.map(p => (
                                <motion.div variants={item} key={p._id} className="card">
                                    <h4 style={{ fontSize: '1.1rem', fontWeight: 700 }}>{p.name}</h4>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1rem' }}>
                                        <span className={`status-badge ${p.status}`}>{p.status}</span>
                                        <span style={{ fontSize: '0.875rem', fontWeight: 600, color: '#64748b' }}>{p.progress}%</span>
                                    </div>
                                    <div style={{ marginTop: '0.5rem', height: '6px', background: '#f1f5f9', borderRadius: '3px', overflow: 'hidden' }}>
                                        <div style={{ width: `${p.progress}%`, height: '100%', background: '#6366f1' }}></div>
                                    </div>
                                    <div style={{ marginTop: '1rem', fontSize: '0.875rem', color: '#64748b', display: 'flex', gap: '1rem' }}>
                                        <span><Users size={14} style={{ verticalAlign: 'middle' }} /> {p.teamMembers.length} Members</span>
                                    </div>
                                </motion.div>
                            ))}
                        </motion.div>
                    </>
                );
            case 'user':
                return (
                    <>
                        <motion.div variants={container} initial="hidden" animate="show" className="stat-grid">
                            <StatCard label="Assigned Tasks" value={data.myTasks.length} icon={<CheckSquare size={24} />} color="#4f46e5" />
                            <StatCard label="Logged Hours" value={data.loggedHours} icon={<Clock size={24} />} color="#059669" />
                            <StatCard label="Upcoming Deadlines" value={data.upcomingDeadlines || 0} icon={<AlertCircle size={24} />} color="#dc2626" />
                            <StatCard label="Completed Tasks" value={data.myTasks.filter(t => t.status === 'done').length} icon={<CheckCircle size={24} />} color="#d97706" />
                        </motion.div>
                        {/* Charts for User */}
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '2rem', marginTop: '2rem', marginBottom: '2rem' }}>
                            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card" style={{ height: '400px', display: 'flex', flexDirection: 'column' }}>
                                <h3 style={{ marginBottom: '1.5rem', fontSize: '1.1rem', fontWeight: 700 }}>My Task Status</h3>
                                <div style={{ flex: 1 }}>
                                    <ResponsiveContainer width="100%" height="100%">
                                        <PieChart>
                                            <Pie
                                                data={[
                                                    { name: 'To Do', value: data.myTasks.filter(t => t.status === 'todo').length },
                                                    { name: 'In Progress', value: data.myTasks.filter(t => t.status === 'in_progress').length },
                                                    { name: 'Done', value: data.myTasks.filter(t => t.status === 'done').length }
                                                ]}
                                                innerRadius={60}
                                                outerRadius={100}
                                                paddingAngle={5}
                                                dataKey="value"
                                            >
                                                {['#e2e8f0', '#6366f1', '#10b981'].map((color, index) => <Cell key={`cell-${index}`} fill={color} />)}
                                            </Pie>
                                            <Tooltip />
                                        </PieChart>
                                    </ResponsiveContainer>
                                    <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', marginTop: '1rem', fontSize: '0.875rem', color: '#64748b' }}>
                                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}><span style={{ width: 8, height: 8, borderRadius: '50%', background: '#e2e8f0' }}></span> To Do</span>
                                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}><span style={{ width: 8, height: 8, borderRadius: '50%', background: '#6366f1' }}></span> In Progress</span>
                                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}><span style={{ width: 8, height: 8, borderRadius: '50%', background: '#10b981' }}></span> Done</span>
                                    </div>
                                </div>
                            </motion.div>
                        </div>
                        <motion.h3 initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ marginBottom: '1.5rem' }}>My Tasks</motion.h3>
                        <motion.div variants={container} initial="hidden" animate="show" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
                            {data.myTasks.map(task => (
                                <motion.div variants={item} key={task._id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                                        <div style={{ fontWeight: 700, fontSize: '1.1rem' }}>{task.title}</div>
                                        <span style={{ padding: '0.25rem 0.75rem', borderRadius: '1rem', backgroundColor: task.priority === 'high' ? '#fee2e2' : '#e0e7ff', color: task.priority === 'high' ? '#ef4444' : '#6366f1', fontSize: '0.75rem', fontWeight: 700 }}>
                                            {task.priority}
                                        </span>
                                    </div>
                                    <div style={{ fontSize: '0.875rem', color: '#64748b' }}>{task.description}</div>
                                    <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: '1rem', marginTop: 'auto', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem', color: '#64748b' }}>
                                        <Clock size={16} />
                                        <span>Due: {new Date(task.dueDate).toLocaleDateString()}</span>
                                    </div>
                                </motion.div>
                            ))}
                        </motion.div>
                    </>
                );
            default:
                return <div>Unknown Role</div>;
        }
    };

    return (
        <Layout>
            {renderContent()}
        </Layout>
    );
};

export default Dashboard;
