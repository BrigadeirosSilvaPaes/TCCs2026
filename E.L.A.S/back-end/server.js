const express = require('express');
const cors = require('cors');
require('dotenv').config();

const { connectDB } = require('./src/config/database');

// Importar rotas
const authRoutes = require('./src/routes/auth');
const profileRoutes = require('./src/routes/profile');
const configRoutes = require('./src/routes/config');
const alertRoutes = require('./src/routes/alerts');

const app = express();

// =====================================================
// MIDDLEWARES
// =====================================================

app.use(cors());
app.use(express.json());


// =====================================================
// ROTAS
// =====================================================

app.use('/api/auth', authRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/config', configRoutes);
app.use('/api/alerts', alertRoutes);


// =====================================================
// ROTA DE SAÚDE
// =====================================================

app.get('/api/health', (req, res) => {
    res.json({
        success: true,
        message: '🚀 Backend E.L.A.S. está funcionando!',
        timestamp: new Date().toISOString(),
        database: 'MySQL',
        version: '1.0.0'
    });
});


// =====================================================
// ROTA PADRÃO
// =====================================================

app.get('/', (req, res) => {
    res.json({
        success: true,
        message: 'Bem-vindo ao backend E.L.A.S.! 👩💻',
        version: '1.0.0',
        endpoints: {
            auth: '/api/auth',
            profile: '/api/profile',
            config: '/api/config',
            alerts: '/api/alerts'
        }
    });
});


// =====================================================
// ROTA 404
// =====================================================

app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Rota não encontrada'
    });
});


// =====================================================
// INICIALIZAÇÃO DO SERVIDOR
// =====================================================

const PORT = process.env.PORT || 3000;

async function startServer() {
    try {
        // Conectar ao MySQL
        await connectDB();

        // Iniciar servidor somente após conexão com o banco
        app.listen(PORT, () => {
            console.log('');
            console.log('========================================');
            console.log('🚀 BACKEND E.L.A.S. INICIADO');
            console.log('========================================');
            console.log(`🎯 Servidor: http://localhost:${PORT}`);
            console.log(`❤️  Health:   http://localhost:${PORT}/api/health`);
            console.log('🗄️  Banco:    MySQL');
            console.log('');
            console.log('📚 Endpoints disponíveis:');
            console.log('   🔐 POST /api/auth/login');
            console.log('   🔐 POST /api/auth/register');
            console.log('   👤 /api/profile');
            console.log('   ⚙️  /api/config');
            console.log('   🚨 /api/alerts');
            console.log('========================================');
        });

    } catch (error) {
        console.error('❌ Não foi possível iniciar o servidor.');
        console.error(error.message);
        process.exit(1);
    }
}

startServer();