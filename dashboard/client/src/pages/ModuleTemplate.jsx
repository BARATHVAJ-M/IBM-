import { useState } from 'react';
import Layout from '../components/Layout';
import { motion } from 'framer-motion';
import {
    Activity,
    Plus,
    Filter,
    Download,
    MoreHorizontal
} from 'lucide-react';

const ModuleTemplate = () => {
    // 1. State Management
    const [isLoading, setIsLoading] = useState(false);

    // 2. Animation Variants (Standard Dashboard Animation)
    const container = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: { staggerChildren: 0.1 }
        }
    };

    const item = {
        hidden: { opacity: 0, y: 20 },
        show: { opacity: 1, y: 0 }
    };

    return (
        <Layout>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>

                {/* --- Header Section --- */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                        <h1 style={{ fontSize: '1.75rem', fontWeight: 800, margin: 0 }}>New Module Title</h1>
                        <p className="text-muted" style={{ marginTop: '0.25rem' }}>Subtitle or description goes here</p>
                    </div>

                    {/* Action Buttons */}
                    <div style={{ display: 'flex', gap: '1rem' }}>
                        <button className="btn" style={{ width: 'auto', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <Plus size={20} />
                            <span>Add New</span>
                        </button>
                    </div>
                </div>

                {/* --- Stats / KPI Grid --- */}
                <motion.div
                    variants={container}
                    initial="hidden"
                    animate="show"
                    className="stat-grid"
                >
                    {/* Card 1 */}
                    <motion.div variants={item} className="stat-card">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                            <div>
                                <div className="stat-label">Metric 1</div>
                                <div className="stat-value">1,234</div>
                            </div>
                            <div style={{ padding: '0.75rem', borderRadius: '1rem', backgroundColor: 'rgba(99, 102, 241, 0.1)', color: '#6366f1' }}>
                                <Activity size={24} />
                            </div>
                        </div>
                    </motion.div>

                    {/* Card 2 */}
                    <motion.div variants={item} className="stat-card">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                            <div>
                                <div className="stat-label">Metric 2</div>
                                <div className="stat-value">85%</div>
                            </div>
                            <div style={{ padding: '0.75rem', borderRadius: '1rem', backgroundColor: 'rgba(16, 185, 129, 0.1)', color: '#10b981' }}>
                                <Activity size={24} />
                            </div>
                        </div>
                    </motion.div>

                    {/* Add more cards as needed */}
                </motion.div>

                {/* --- Main Content Area --- */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="card"
                >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                        <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Data Overview</h3>

                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                            <button style={{ background: 'none', border: 'none', padding: '0.5rem', cursor: 'pointer', color: '#94a3b8' }}>
                                <Filter size={20} />
                            </button>
                            <button style={{ background: 'none', border: 'none', padding: '0.5rem', cursor: 'pointer', color: '#94a3b8' }}>
                                <Download size={20} />
                            </button>
                        </div>
                    </div>

                    {/* Content Placeholder (Table, List, or Chart) */}
                    <div style={{ padding: '2rem', textAlign: 'center', border: '2px dashed #e2e8f0', borderRadius: '1rem', color: '#94a3b8' }}>
                        <p>Module content goes here...</p>
                    </div>

                </motion.div>
            </div>
        </Layout>
    );
};

export default ModuleTemplate;
