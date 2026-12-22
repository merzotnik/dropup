import express from 'express';

const app = express();
const PORT = 3000;

app.use(express.json());

// Quick check that the backend is alive
app.get('/api/health', (req, res) => {
  res.json({ ok: true });
});

app.listen(PORT, () => {
  console.log(`Server: http://localhost:${PORT}`);
});
