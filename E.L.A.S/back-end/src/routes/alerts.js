const express = require('express');
const { Alert, User } = require('../models');
const authMiddleware = require('../middleware/auth');

const router = express.Router();


// =====================================================
// FUNÇÃO AUXILIAR - VALIDAR LOCALIZAÇÃO
// =====================================================

function validarLocalizacao(latitude, longitude) {
    const lat = Number(latitude);
    const lng = Number(longitude);

    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
        return null;
    }

    if (lat < -90 || lat > 90) {
        return null;
    }

    if (lng < -180 || lng > 180) {
        return null;
    }

    return {
        latitude: lat,
        longitude: lng
    };
}


// =====================================================
// POST /api/alerts
// Criar alerta para usuário logado
// =====================================================

router.post('/', authMiddleware, async(req, res) => {
    try {
        const {
            latitude,
            longitude,
            tipo_alerta = 'sos',
            mensagem = ''
        } = req.body;

        if (latitude === undefined || latitude === null ||
            longitude === undefined || longitude === null) {
            return res.status(400).json({
                success: false,
                message: 'Latitude e longitude são obrigatórias'
            });
        }

        const localizacao = validarLocalizacao(latitude, longitude);

        if (!localizacao) {
            return res.status(400).json({
                success: false,
                message: 'Latitude ou longitude inválida'
            });
        }

        const tiposPermitidos = [
            'emergencia',
            'sos',
            'perigo'
        ];

        if (!tiposPermitidos.includes(tipo_alerta)) {
            return res.status(400).json({
                success: false,
                message: 'Tipo de alerta inválido'
            });
        }

        // Buscar usuário autenticado
        const user = await User.findByPk(req.user.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'Usuário não encontrado'
            });
        }

        const alert = await Alert.create({
            usuario_id: user.id,
            tipo_alerta,
            numero_medida: user.numero_medida,
            latitude: localizacao.latitude,
            longitude: localizacao.longitude,
            mensagem: String(mensagem || '')
        });

        const alertWithUser = await Alert.findByPk(alert.id, {
            include: [{
                model: User,
                as: 'usuario',
                attributes: [
                    'nome',
                    'nome_social',
                    'telefone'
                ]
            }]
        });

        return res.status(201).json({
            success: true,
            message: 'Alerta registrado com sucesso',
            data: alertWithUser
        });

    } catch (error) {
        console.error('❌ Erro ao registrar alerta:', error);

        return res.status(500).json({
            success: false,
            message: 'Erro ao registrar alerta'
        });
    }
});


// =====================================================
// POST /api/alerts/public
// Criar alerta sem autenticação
// =====================================================

router.post('/public', async(req, res) => {
    try {
        const {
            numero_medida,
            latitude,
            longitude,
            usuario_id,
            tipo_alerta = 'sos',
            mensagem = ''
        } = req.body;

        if (!numero_medida ||
            usuario_id === undefined ||
            latitude === undefined ||
            latitude === null ||
            longitude === undefined ||
            longitude === null
        ) {
            return res.status(400).json({
                success: false,
                message: 'Dados obrigatórios não informados'
            });
        }

        const localizacao = validarLocalizacao(latitude, longitude);

        if (!localizacao) {
            return res.status(400).json({
                success: false,
                message: 'Latitude ou longitude inválida'
            });
        }

        const tiposPermitidos = [
            'emergencia',
            'sos',
            'perigo'
        ];

        if (!tiposPermitidos.includes(tipo_alerta)) {
            return res.status(400).json({
                success: false,
                message: 'Tipo de alerta inválido'
            });
        }

        const user = await User.findByPk(usuario_id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'Usuário não encontrado'
            });
        }

        const alert = await Alert.create({
            usuario_id,
            tipo_alerta,
            numero_medida,
            latitude: localizacao.latitude,
            longitude: localizacao.longitude,
            mensagem: String(mensagem || '')
        });

        const alertWithUser = await Alert.findByPk(alert.id, {
            include: [{
                model: User,
                as: 'usuario',
                attributes: [
                    'nome',
                    'nome_social',
                    'telefone'
                ]
            }]
        });

        return res.status(201).json({
            success: true,
            message: 'Alerta registrado com sucesso',
            data: alertWithUser
        });

    } catch (error) {
        console.error('❌ Erro ao registrar alerta público:', error);

        return res.status(500).json({
            success: false,
            message: 'Erro ao registrar alerta'
        });
    }
});


// =====================================================
// GET /api/alerts/user
// Alertas do usuário logado
// =====================================================

router.get('/user', authMiddleware, async(req, res) => {
    try {
        let limit = parseInt(req.query.limit) || 50;
        let page = parseInt(req.query.page) || 1;

        limit = Math.min(Math.max(limit, 1), 100);
        page = Math.max(page, 1);

        const offset = (page - 1) * limit;

        const { count, rows: alerts } = await Alert.findAndCountAll({
            where: {
                usuario_id: req.user.id
            },

            include: [{
                model: User,
                as: 'usuario',
                attributes: [
                    'nome',
                    'nome_social',
                    'telefone'
                ]
            }],

            order: [
                ['criado_em', 'DESC']
            ],

            limit,
            offset
        });

        return res.json({
            success: true,
            data: alerts,
            pagination: {
                page,
                limit,
                total: count,
                pages: Math.ceil(count / limit)
            }
        });

    } catch (error) {
        console.error('❌ Erro ao buscar alertas:', error);

        return res.status(500).json({
            success: false,
            message: 'Erro ao buscar alertas'
        });
    }
});


// =====================================================
// GET /api/alerts/user/:usuario_id
// Buscar alertas de um usuário
// =====================================================

router.get('/user/:usuario_id', async(req, res) => {
    try {
        const usuario_id = Number(req.params.usuario_id);

        if (!Number.isInteger(usuario_id) || usuario_id <= 0) {
            return res.status(400).json({
                success: false,
                message: 'ID de usuário inválido'
            });
        }

        let limit = parseInt(req.query.limit) || 50;
        let page = parseInt(req.query.page) || 1;

        limit = Math.min(Math.max(limit, 1), 100);
        page = Math.max(page, 1);

        const offset = (page - 1) * limit;

        const user = await User.findByPk(usuario_id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'Usuário não encontrado'
            });
        }

        const { count, rows: alerts } = await Alert.findAndCountAll({
            where: {
                usuario_id
            },

            include: [{
                model: User,
                as: 'usuario',
                attributes: [
                    'nome',
                    'nome_social',
                    'telefone'
                ]
            }],

            order: [
                ['criado_em', 'DESC']
            ],

            limit,
            offset
        });

        return res.json({
            success: true,
            data: alerts,
            pagination: {
                page,
                limit,
                total: count,
                pages: Math.ceil(count / limit)
            }
        });

    } catch (error) {
        console.error('❌ Erro ao buscar alertas:', error);

        return res.status(500).json({
            success: false,
            message: 'Erro ao buscar alertas'
        });
    }
});


// =====================================================
// PUT /api/alerts/:id/resolve
// Resolver alerta do usuário logado
// =====================================================

router.put('/:id/resolve', authMiddleware, async(req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                success: false,
                message: 'ID de alerta inválido'
            });
        }

        const alert = await Alert.findOne({
            where: {
                id,
                usuario_id: req.user.id
            },

            include: [{
                model: User,
                as: 'usuario',
                attributes: [
                    'nome',
                    'nome_social',
                    'telefone'
                ]
            }]
        });

        if (!alert) {
            return res.status(404).json({
                success: false,
                message: 'Alerta não encontrado'
            });
        }

        alert.status = 'resolvido';
        alert.resolvido_em = new Date();

        await alert.save();

        return res.json({
            success: true,
            message: 'Alerta marcado como resolvido',
            data: alert
        });

    } catch (error) {
        console.error('❌ Erro ao resolver alerta:', error);

        return res.status(500).json({
            success: false,
            message: 'Erro interno do servidor'
        });
    }
});


// =====================================================
// PUT /api/alerts/:id/resolve-public
// Resolver alerta sem autenticação
// =====================================================

router.put('/:id/resolve-public', async(req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                success: false,
                message: 'ID de alerta inválido'
            });
        }

        const alert = await Alert.findByPk(id, {
            include: [{
                model: User,
                as: 'usuario',
                attributes: [
                    'nome',
                    'nome_social',
                    'telefone'
                ]
            }]
        });

        if (!alert) {
            return res.status(404).json({
                success: false,
                message: 'Alerta não encontrado'
            });
        }

        alert.status = 'resolvido';
        alert.resolvido_em = new Date();

        await alert.save();

        return res.json({
            success: true,
            message: 'Alerta marcado como resolvido',
            data: alert
        });

    } catch (error) {
        console.error('❌ Erro ao resolver alerta:', error);

        return res.status(500).json({
            success: false,
            message: 'Erro interno do servidor'
        });
    }
});


// =====================================================
// GET /api/alerts
// Buscar todos os alertas
// =====================================================

router.get('/', async(req, res) => {
    try {
        let limit = parseInt(req.query.limit) || 50;
        let page = parseInt(req.query.page) || 1;

        limit = Math.min(Math.max(limit, 1), 100);
        page = Math.max(page, 1);

        const offset = (page - 1) * limit;

        const whereClause = {};

        if (req.query.status) {
            const statusPermitidos = [
                'ativo',
                'cancelado',
                'resolvido'
            ];

            if (!statusPermitidos.includes(req.query.status)) {
                return res.status(400).json({
                    success: false,
                    message: 'Status inválido'
                });
            }

            whereClause.status = req.query.status;
        }

        const { count, rows: alerts } = await Alert.findAndCountAll({
            where: whereClause,

            include: [{
                model: User,
                as: 'usuario',
                attributes: [
                    'nome',
                    'nome_social',
                    'telefone',
                    'cpf'
                ]
            }],

            order: [
                ['criado_em', 'DESC']
            ],

            limit,
            offset
        });

        return res.json({
            success: true,
            data: alerts,
            pagination: {
                page,
                limit,
                total: count,
                pages: Math.ceil(count / limit)
            }
        });

    } catch (error) {
        console.error('❌ Erro ao buscar todos os alertas:', error);

        return res.status(500).json({
            success: false,
            message: 'Erro ao buscar alertas'
        });
    }
});


module.exports = router;