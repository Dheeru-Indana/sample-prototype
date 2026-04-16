import express from 'express';
import mlRoutes from './routes/mlRoutes';

const app = express();
app.use(express.json());

// Registration of ML Routes as requested
app.use('/api/v1/ai', mlRoutes);

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Backend server listening on port ${PORT}`);
});

export default app;
