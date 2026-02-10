import Layout from '../components/Layout';

const Placeholder = ({ title }) => (
    <Layout>
        <div style={{ padding: '2rem' }}>
            <h2 style={{ marginBottom: '1.5rem', fontSize: '1.5rem', fontWeight: 700 }}>{title}</h2>
            <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
                <p style={{ color: '#64748b', fontSize: '1rem' }}>No data available yet.</p>
            </div>
        </div>
    </Layout>
);

export default Placeholder;
