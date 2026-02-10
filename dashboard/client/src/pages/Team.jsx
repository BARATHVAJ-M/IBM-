import { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import Layout from '../components/Layout';
import { motion } from 'framer-motion';
import { Users } from 'lucide-react';

const Team = () => {
    const { user } = useAuth();
    const [team, setTeam] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchTeam = async () => {
            try {
                const config = { headers: { Authorization: `Bearer ${user.token}` } };
                const { data } = await axios.get('http://localhost:5000/api/dashboard/data/team', config);
                setTeam(data);
                setLoading(false);
            } catch (error) {
                console.error(error);
                setLoading(false);
            }
        };
        fetchTeam();
    }, [user]);

    const container = {
        hidden: { opacity: 0 },
        show: { opacity: 1, transition: { staggerChildren: 0.1 } }
    };

    const item = {
        hidden: { opacity: 0, scale: 0.9 },
        show: { opacity: 1, scale: 1 }
    };

    if (loading) return <Layout><div style={{ padding: '2rem' }}>Loading Team...</div></Layout>;

    return (
        <Layout>
            <motion.div variants={container} initial="hidden" animate="show">
                <h2 style={{ marginBottom: '2rem', fontSize: '1.5rem', fontWeight: 700 }}>Team Directory</h2>

                {team.length === 0 ? (
                    <div className="card" style={{ padding: '4rem', textAlign: 'center' }}>
                        <div style={{ background: '#f1f5f9', width: '64px', height: '64px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem', color: '#94a3b8' }}>
                            <Users size={32} />
                        </div>
                        <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#1e293b', marginBottom: '0.5rem' }}>No Team Members Found</h3>
                        <p style={{ color: '#64748b' }}>There are currently no members in your team.</p>
                    </div>
                ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '1.5rem' }}>
                        {team.map(member => (
                            <motion.div variants={item} key={member._id} className="card" style={{ textAlign: 'center' }}>
                                <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: 'linear-gradient(135deg, #6366f1, #a855f7)', margin: '0 auto 1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem', color: 'white', fontWeight: 700 }}>
                                    {member.name.charAt(0)}
                                </div>
                                <h3 style={{ fontSize: '1.1rem', marginBottom: '0.25rem' }}>{member.name}</h3>
                                <div style={{ fontSize: '0.875rem', color: '#64748b', marginBottom: '1rem', textTransform: 'capitalize' }}>{member.role.replace('_', ' ')}</div>
                                <div style={{ background: '#f8fafc', padding: '0.5rem', borderRadius: '0.5rem', fontSize: '0.875rem', marginBottom: '1rem' }}>
                                    {member.email}
                                </div>
                                <button className="btn" style={{ padding: '0.5rem', fontSize: '0.875rem', background: 'transparent', border: '1px solid #6366f1', color: '#6366f1', width: 'auto' }}>Edit Profile</button>
                            </motion.div>
                        ))}
                    </div>
                )}
            </motion.div>
        </Layout>
    );
};

export default Team;
