import express from 'express';
import cors from 'cors';

const app = express();
const PORT = 3001;

// Habilitar CORS para todas las peticiones
app.use(cors());
app.use(express.json());

// Proxy endpoint para Binance P2P
app.post('/api/binance-p2p', async (req, res) => {
    try {
        const response = await fetch('https://p2p.binance.com/bapi/c2c/v2/friendly/c2c/adv/search', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(req.body)
        });

        const data = await response.json();
        res.json(data);
    } catch (error) {
        console.error('Error fetching from Binance:', error);
        res.status(500).json({ error: 'Failed to fetch data from Binance' });
    }
});

// Endpoint para obtener la tasa oficial del BCV/USD
app.get('/api/bcv', async (req, res) => {
    try {
        // Usar API de exchangerate que tiene tasa USD/VES actualizada
        const response = await fetch('https://api.exchangerate-api.com/v4/latest/USD');
        const data = await response.json();

        if (data && data.rates && data.rates.VES) {
            const bcvRate = parseFloat(data.rates.VES);
            res.json({ rate: bcvRate, source: 'ExchangeRate API', lastUpdate: data.date });
        } else {
            throw new Error('No VES rate found');
        }
    } catch (error) {
        console.error('Error fetching BCV rate:', error);
        // Fallback: retornar null para que use estimación
        res.status(500).json({ error: 'Failed to fetch BCV rate', rate: null });
    }
});

// Escuchar en todas las interfaces de red (0.0.0.0) para acceso remoto
app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Proxy CORS corriendo en http://localhost:${PORT}`);
    console.log(`🌐 Acceso remoto: http://192.168.1.108:${PORT}`);
    console.log(`📊 Endpoint Binance: /api/binance-p2p`);
    console.log(`💵 Endpoint BCV: /api/bcv`);
    console.log(`\n📱 Desde otros dispositivos usa: http://192.168.1.108:5173`);
});
