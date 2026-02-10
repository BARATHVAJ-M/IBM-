import { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import {
    LayoutDashboard, Users, FolderKanban, LogOut,
    Menu, X, CheckSquare, Sun, Moon, Clock, Bell
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';

const Layout = ({ children }) => {
    const { user, logout } = useAuth();
    const { darkMode, toggleTheme } = useTheme();
    const location = useLocation();
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);

    // Notification State
    const [notifications, setNotifications] = useState([]);
    const [showNotifications, setShowNotifications] = useState(false);
    const [unreadCount, setUnreadCount] = useState(0);
    const notificationRef = useRef(null);

    // Fetch Notifications
    const fetchNotifications = async () => {
        try {
            const config = { headers: { Authorization: `Bearer ${user.token}` } };
            const { data } = await axios.get('http://localhost:5000/api/notifications', config);
            setNotifications(data);
            setUnreadCount(data.filter(n => !n.read).length);
        } catch (error) {
            console.error("Failed to fetch notifications", error);
        }
    };

    useEffect(() => {
        if (user) {
            fetchNotifications();
            // Poll every 30 seconds
            const interval = setInterval(fetchNotifications, 30000);
            return () => clearInterval(interval);
        }
    }, [user]);

    // Close dropdown on click outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (notificationRef.current && !notificationRef.current.contains(event.target)) {
                setShowNotifications(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const markAsRead = async (id) => {
        try {
            const config = { headers: { Authorization: `Bearer ${user.token}` } };
            await axios.put(`http://localhost:5000/api/notifications/${id}/read`, {}, config);
            setNotifications(notifications.map(n => n._id === id ? { ...n, read: true } : n));
            setUnreadCount(prev => Math.max(0, prev - 1));
        } catch (error) {
            console.error(error);
        }
    };

    if (!user) return null;

    const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);

    const getNavItems = () => {
        const items = [
            { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
        ];

        if (user.role === 'admin') {
            items.push({ name: 'Users', path: '/users', icon: Users });
            items.push({ name: 'Projects', path: '/projects', icon: FolderKanban });
        } else if (user.role === 'projectManager') {
            items.push({ name: 'Projects', path: '/projects', icon: FolderKanban });
            items.push({ name: 'Team', path: '/team', icon: Users });
        } else if (user.role === 'lead') {
            items.push({ name: 'My Team', path: '/team', icon: Users });
            items.push({ name: 'Projects', path: '/projects', icon: FolderKanban });
            items.push({ name: 'Approvals', path: '/approvals', icon: CheckSquare });
        } else {
            items.push({ name: 'My Tasks', path: '/tasks', icon: CheckSquare });
            items.push({ name: 'Timesheet', path: '/timesheet', icon: Clock });
        }
        return items;
    };

    return (
        <div className={darkMode ? 'dark' : ''} style={{ display: 'flex', minHeight: '100vh', backgroundColor: darkMode ? '#0f172a' : '#f8fafc', color: darkMode ? '#f1f5f9' : '#1e293b', transition: 'background-color 0.3s, color 0.3s' }}>
            {/* Sidebar */}
            <motion.aside
                initial={{ width: 250 }}
                animate={{ width: isSidebarOpen ? 250 : 80 }}
                style={{
                    backgroundColor: darkMode ? '#1e293b' : 'white',
                    borderRight: `1px solid ${darkMode ? '#334155' : '#e2e8f0'}`,
                    display: 'flex',
                    flexDirection: 'column',
                    position: 'sticky',
                    top: 0,
                    height: '100vh',
                    boxShadow: '4px 0 24px 0 rgba(0,0,0,0.02)',
                    zIndex: 20
                }}
            >
                <div style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: isSidebarOpen ? 'space-between' : 'center' }}>
                    {isSidebarOpen && <h1 style={{ fontWeight: 800, fontSize: '1.5rem', color: '#6366f1', letterSpacing: '-0.025em' }}>NexusDash</h1>}
                    <button onClick={toggleSidebar} style={{ background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer' }}>
                        {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
                    </button>
                </div>

                <nav style={{ flex: 1, padding: '1rem' }}>
                    <ul style={{ listStyle: 'none', padding: 0, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                        {getNavItems().map((item) => {
                            const isActive = location.pathname === item.path;
                            return (
                                <li key={item.path}>
                                    <Link
                                        to={item.path}
                                        style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '0.75rem',
                                            padding: '0.75rem 1rem',
                                            borderRadius: '0.75rem',
                                            textDecoration: 'none',
                                            color: isActive ? 'white' : (darkMode ? '#94a3b8' : '#64748b'),
                                            backgroundColor: isActive ? '#6366f1' : 'transparent',
                                            fontWeight: isActive ? 600 : 500,
                                            justifyContent: isSidebarOpen ? 'flex-start' : 'center',
                                            transition: 'all 0.2s'
                                        }}
                                    >
                                        <item.icon size={20} />
                                        {isSidebarOpen && <span>{item.name}</span>}
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>
                </nav>

                <div style={{ padding: '1.5rem', borderTop: `1px solid ${darkMode ? '#334155' : '#e2e8f0'}` }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: isSidebarOpen ? 'space-between' : 'center', marginBottom: '1rem' }}>
                        {isSidebarOpen && <span style={{ fontSize: '0.875rem', fontWeight: 600 }}>Theme</span>}
                        <button onClick={toggleTheme} style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: darkMode ? '#fbbf24' : '#64748b' }}>
                            {darkMode ? <Sun size={20} /> : <Moon size={20} />}
                        </button>
                    </div>

                    <button
                        onClick={logout}
                        style={{
                            width: '100%',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.75rem',
                            padding: '0.75rem 1rem',
                            borderRadius: '0.75rem',
                            border: 'none',
                            background: darkMode ? '#334155' : '#f1f5f9',
                            color: '#ef4444',
                            cursor: 'pointer',
                            justifyContent: isSidebarOpen ? 'flex-start' : 'center',
                            fontWeight: 600
                        }}
                    >
                        <LogOut size={20} />
                        {isSidebarOpen && <span>Logout</span>}
                    </button>

                    {isSidebarOpen && (
                        <Link to="/profile" style={{ marginTop: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem', textDecoration: 'none', color: 'inherit' }}>
                            <div style={{ width: 32, height: 32, borderRadius: '50%', background: '#6366f1', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.875rem' }}>
                                {user?.name?.charAt(0) || 'U'}
                            </div>
                            <div style={{ overflow: 'hidden' }}>
                                <div style={{ fontSize: '0.875rem', fontWeight: 600, whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>{user?.name}</div>
                                <div style={{ fontSize: '0.75rem', color: '#94a3b8', textTransform: 'capitalize' }}>{user.role.replace('_', ' ')}</div>
                            </div>
                        </Link>
                    )}
                </div>
            </motion.aside>

            {/* Main Content */}
            <main style={{ flex: 1, padding: '2rem', overflowY: 'auto', position: 'relative' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                    <div>
                        <h1 style={{ fontSize: '1.75rem', fontWeight: 800, background: 'linear-gradient(to right, #6366f1, #a855f7)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', margin: 0 }}>
                            Dashboard Overview
                        </h1>
                        <p style={{ margin: '0.25rem 0 0', color: darkMode ? '#94a3b8' : '#64748b' }}>
                            Welcome back, <span style={{ fontWeight: 700, color: darkMode ? '#818cf8' : '#4f46e5' }}>{user.name}</span>! 👋
                        </p>
                    </div>

                    <div style={{ position: 'relative' }} ref={notificationRef}>
                        <button
                            onClick={() => setShowNotifications(!showNotifications)}
                            style={{ background: 'none', border: 'none', cursor: 'pointer', position: 'relative', color: darkMode ? '#94a3b8' : '#64748b', display: 'flex', alignItems: 'center', justifyContent: 'center', width: '40px', height: '40px', borderRadius: '50%', backgroundColor: darkMode ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)' }}
                        >
                            <Bell size={20} />
                            {unreadCount > 0 && (
                                <span style={{ position: 'absolute', top: 8, right: 8, background: '#ef4444', border: `2px solid ${darkMode ? '#1e293b' : 'white'}`, width: 10, height: 10, borderRadius: '50%' }}></span>
                            )}
                        </button>

                        <AnimatePresence>
                            {showNotifications && (
                                <motion.div
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: 10 }}
                                    className="notification-dropdown"
                                >
                                    <div style={{ padding: '1rem', borderBottom: `1px solid ${darkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)'}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <span style={{ fontWeight: 600 }}>Notifications</span>
                                        <button onClick={fetchNotifications} style={{ fontSize: '0.75rem', background: 'none', border: 'none', color: '#6366f1', cursor: 'pointer' }}>Refresh</button>
                                    </div>
                                    <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
                                        {notifications.length === 0 ? (
                                            <div style={{ padding: '2rem', textAlign: 'center', color: '#94a3b8', fontSize: '0.875rem' }}>No notifications</div>
                                        ) : (
                                            notifications.map(n => (
                                                <div
                                                    key={n._id}
                                                    className={`notification-item ${!n.read ? 'unread' : ''}`}
                                                    onClick={() => markAsRead(n._id)}
                                                >
                                                    <div style={{ fontSize: '0.875rem' }}>{n.message}</div>
                                                    <div style={{ fontSize: '0.75rem', color: '#94a3b8', marginTop: '0.25rem' }}>{new Date(n.createdAt).toLocaleString()}</div>
                                                </div>
                                            ))
                                        )}
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>

                <div className="page-transition">
                    {children}
                </div>
            </main>
        </div>
    );
};

export default Layout;
