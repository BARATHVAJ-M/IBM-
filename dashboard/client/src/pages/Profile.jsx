import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import Layout from '../components/Layout';
import { motion } from 'framer-motion';
import axios from 'axios';
import { User, Mail, Shield, Save, Phone } from 'lucide-react';

const Profile = () => {
    const { user } = useAuth();

    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (user) {
            setName(user.name || '');
            setEmail(user.email || '');
            setPhone(user.phone || '');
        }
    }, [user]);

    const submitHandler = async (e) => {
        e.preventDefault();
        setMessage('');
        setError('');

        if (password && password !== confirmPassword) {
            setError('Passwords do not match');
            return;
        }

        setLoading(true);

        try {
            const config = {
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${user.token}`,
                },
            };

            const { data } = await axios.put(
                'http://localhost:5000/api/user/profile',
                { name, email, phone, password: password || undefined },
                config
            );

            setMessage('Profile Updated Successfully!');
            localStorage.setItem('userInfo', JSON.stringify(data));
            setPassword('');
            setConfirmPassword('');

            setTimeout(() => window.location.reload(), 1000);
        } catch (err) {
            setError(err.response?.data?.message || err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Layout>
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
                <h2 style={{ marginBottom: '2rem', fontSize: '1.5rem', fontWeight: 700 }}>User Profile</h2>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: '2rem' }}>
                    <div className="card">
                        <h3 style={{ marginBottom: '1.5rem', fontSize: '1.1rem', borderBottom: '1px solid #f1f5f9', paddingBottom: '0.5rem' }}>Edit Details</h3>
                        {message && <div style={{ padding: '1rem', background: '#dcfce7', color: '#166534', borderRadius: '0.5rem', marginBottom: '1rem' }}>{message}</div>}
                        {error && <div style={{ padding: '1rem', background: '#fee2e2', color: '#991b1b', borderRadius: '0.5rem', marginBottom: '1rem' }}>{error}</div>}

                        <form onSubmit={submitHandler} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            <div className="form-group">
                                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 600, color: '#64748b' }}>
                                    <User size={16} /> Full Name
                                </label>
                                <input
                                    type="text"
                                    placeholder="Enter name"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    className="form-control"
                                />
                            </div>

                            <div className="form-group">
                                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 600, color: '#64748b' }}>
                                    <Mail size={16} /> Email Address
                                </label>
                                <input
                                    type="email"
                                    placeholder="Enter email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="form-control"
                                />
                            </div>

                            <div className="form-group">
                                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 600, color: '#64748b' }}>
                                    <Phone size={16} /> Phone Number
                                </label>
                                <input
                                    type="tel"
                                    placeholder="Enter phone number"
                                    value={phone}
                                    onChange={(e) => setPhone(e.target.value)}
                                    className="form-control"
                                />
                            </div>

                            <div className="form-group">
                                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 600, color: '#64748b' }}>
                                    <Shield size={16} /> New Password (Optional)
                                </label>
                                <input
                                    type="password"
                                    placeholder="Leave blank to keep current"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="form-control"
                                />
                            </div>

                            <div className="form-group">
                                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 600, color: '#64748b' }}>
                                    <Shield size={16} /> Confirm Password
                                </label>
                                <input
                                    type="password"
                                    placeholder="Confirm new password"
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    className="form-control"
                                />
                            </div>

                            <button
                                type="submit"
                                className="btn btn-primary"
                                style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', marginTop: '1rem' }}
                                disabled={loading}
                            >
                                <Save size={18} /> {loading ? 'Updating...' : 'Update Profile'}
                            </button>
                        </form>
                    </div>

                    <div>
                        <div className="card" style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
                            <div style={{ width: '100px', height: '100px', borderRadius: '50%', background: 'linear-gradient(135deg, #6366f1, #a855f7)', margin: '0 auto 1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2.5rem', color: 'white', fontWeight: 700 }}>
                                {name?.charAt(0).toUpperCase()}
                            </div>
                            <h3 style={{ fontSize: '1.25rem', marginBottom: '0.25rem' }}>{name}</h3>
                            <div style={{ fontSize: '0.875rem', color: '#64748b' }}>{email}</div>
                            {phone && <div style={{ fontSize: '0.875rem', color: '#64748b', marginTop: '0.25rem' }}>{phone}</div>}
                            <div style={{ marginTop: '1rem', display: 'inline-block', padding: '0.25rem 0.75rem', background: '#e0e7ff', borderRadius: '1rem', fontSize: '0.75rem', fontWeight: 600, textTransform: 'capitalize', color: '#4338ca' }}>
                                {user?.role}
                            </div>
                        </div>
                    </div>
                </div>
            </motion.div>
        </Layout>
    );
};

export default Profile;
