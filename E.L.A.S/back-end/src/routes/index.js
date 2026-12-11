const express = require('express');

const authRoutes = require('./auth');
const profileRoutes = require('./profile');
const configRoutes = require('./config');
const alertRoutes = require('./alerts');

const authMiddleware = require('../middleware/auth');

const router = express.Router();


// =====================================================
// ROTAS PÚBLICAS
// =====================================================

router.use('/auth', authRoutes);


// =====================================================
// ROTAS PROTEGIDAS
// =====================================================

router.use('/profile', authMiddleware, profileRoutes);
router.use('/config', authMiddleware, configRoutes);
router.use('/alerts', authMiddleware, alertRoutes);


// =====================================================
// ROTA DE SAÚDE
// =====================================================

router.get('/health', (req, res) => {
    res.json({
        success: true,
        message: 'API E.L.A.S. está funcionando!',
        timestamp: new Date().toISOString(),
        database: 'MySQL'
    });
});


module.exports = router;