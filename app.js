// ----------------------
// 1️⃣ Initialize Datadog tracer first
// ----------------------
const tracer = require('dd-trace').init({
    service: process.env.DD_SERVICE || 'nodejs-apm-demo',
    env: process.env.DD_ENV || 'production',
    version: process.env.DD_VERSION || '1.0.0',
    logInjection: process.env.DD_LOGS_INJECTION === 'true', // optional
    runtimeMetrics: process.env.DD_RUNTIME_METRICS_ENABLED === 'true'
});

// ----------------------
// 2️⃣ Rest of your imports
// ----------------------
const express = require('express');
const axios = require('axios');
const app = express();

const PORT = process.env.PORT || 3000;
const SERVICE_NAME = process.env.DD_SERVICE || 'nodejs-apm-demo';

// ----------------------
// Middleware and routes (same as before)
// ----------------------
app.use(express.json());
app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
    next();
});

// Root endpoint
app.get('/', (req, res) => {
    res.json({
        service: SERVICE_NAME,
        message: 'Welcome to Node.js APM Demo',
        timestamp: new Date().toISOString(),
        environment: process.env.DD_ENV || 'development'
    });
});

// Health check
app.get('/health', (req, res) => {
    res.status(200).json({ status: 'healthy', service: SERVICE_NAME });
});

// Readiness check
app.get('/ready', (req, res) => {
    res.status(200).json({ status: 'ready', service: SERVICE_NAME });
});

// Simulate database query (with artificial delay)
app.get('/api/users', async (req, res) => {
    try {
        await new Promise(resolve => setTimeout(resolve, 50 + Math.random() * 100));
        const users = [
            { id: 1, name: 'Alice Johnson', email: 'alice@example.com' },
            { id: 2, name: 'Bob Smith', email: 'bob@example.com' },
            { id: 3, name: 'Carol Williams', email: 'carol@example.com' }
        ];
        res.json({ success: true, count: users.length, data: users });
    } catch (error) {
        console.error('Error fetching users:', error);
        res.status(500).json({ error: 'Failed to fetch users' });
    }
});

// Simulate external API call
app.get('/api/external', async (req, res) => {
    try {
        const response = await axios.get('https://jsonplaceholder.typicode.com/posts/1');
        res.json({ success: true, externalData: response.data });
    } catch (error) {
        console.error('Error calling external API:', error.message);
        res.status(500).json({ error: 'External API call failed' });
    }
});

// Simulate slow endpoint
app.get('/api/slow', async (req, res) => {
    const delay = 2000 + Math.random() * 1000;
    await new Promise(resolve => setTimeout(resolve, delay));
    res.json({ message: 'This was intentionally slow', delay: `${Math.round(delay)}ms` });
});

// Simulate error endpoint
app.get('/api/error', (req, res) => {
    if (Math.random() > 0.5) throw new Error('Random error occurred!');
    res.json({ message: 'No error this time!' });
});

// Error handler
app.use((err, req, res, next) => {
    console.error('Error:', err.message);
    res.status(500).json({ error: err.message, service: SERVICE_NAME });
});

// Start server
app.listen(PORT, '0.0.0.0', () => {
    console.log(`${SERVICE_NAME} listening on port ${PORT}`);
    console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`DD_ENV: ${process.env.DD_ENV || 'not set'}`);
    console.log(`DD_SERVICE: ${process.env.DD_SERVICE || 'not set'}`);
    console.log(`DD_VERSION: ${process.env.DD_VERSION || 'not set'}`);
    console.log(`DD_TRACE_ENABLED: ${process.env.DD_TRACE_ENABLED || 'not set'}`);
    console.log(`DD_AGENT_HOST: ${process.env.DD_AGENT_HOST || 'not set'}`);
});