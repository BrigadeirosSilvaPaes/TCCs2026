const express = require('express');
const { Alert, User } = require('../models');

const router = express.Router();


// =====================================================
// POST /api/alerts
// Registrar novo alerta
// =====================================================

router.post('/', async(req, res) => {
    try {
        const {
            numero_medida,
            latitude,
            longitude,
            usuario_id,
            tipo_alerta = 'sos',
            mensagem = ''
        } = req.body;

        // -------------------------------------------------
        // Validação dos campos obrigatórios
        // -------------------------------------------------

        const camposFaltando = [];

        if (!numero_medida) camposFaltando.push('numero_medida');
        if (latitude === undefined || latitude === null) {
            camposFaltando.push('latitude');
        }
        if (longitude === undefined || longitude === null) {
            camposFaltando.push('longitude');
        }
        if (!usuario_id) camposFaltando.push('usuario_id');

        if (camposFaltando.length > 0) {
            return res.status(400).json({
                success: false,
                message: `Campos obrigatórios não informados: ${camposFaltando.join(', ')}`
            });
        }


        // -------------------------------------------------
        // Converter coordenadas
        // -------------------------------------------------

        const latitudeNumerica = Number(latitude);
        const longitudeNumerica = Number(longitude);

        if (!Number.isFinite(latitudeNumerica) ||
            !Number.isFinite(longitudeNumerica)
        ) {
            return res.status(400).json({
                success: false,
                message: 'Latitude e longitude devem ser valores numéricos válidos'
            });
        }


        // -------------------------------------------------
        // Validar coordenadas
        // -------------------------------------------------

        if (
            latitudeNumerica < -90 ||
            latitudeNumerica > 90
        ) {
            return res.status(400).json({
                success: false,
                message: 'Latitude inválida'
            });
        }

        if (
            longitudeNumerica < -180 ||
            longitudeNumerica > 180
        ) {
            return res.status(400).json({
                success: false,
                message: 'Longitude inválida'
            });
        }


        // -------------------------------------------------
        // Validar tipo de alerta
        // -------------------------------------------------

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


        // -------------------------------------------------
        // Verificar se usuário existe
        // -------------------------------------------------

        const usuario = await User.findByPk(usuario_id);

        if (!usuario) {
            return res.status(404).json({
                success: false,
                message: 'Usuário não encontrado'
            });
        }


        // -------------------------------------------------
        // Criar alerta
        // -------------------------------------------------

        const alert = await Alert.create({
            usuario_id,
            tipo_alerta,
            numero_medida,
            latitude: latitudeNumerica,
            longitude: longitudeNumerica,
            mensagem
        });


        // -------------------------------------------------
        // Buscar alerta com dados do usuário
        // -------------------------------------------------

        const alertWithUser = await Alert.findByPk(alert.id, {
            include: [{
                model: User,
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
            message: 'Erro ao registrar alerta',
            error: error.message
        });
    }
});


// =====================================================
// GET /api/alerts/user/:usuario_id
// Buscar alertas de um usuário
// =====================================================

router.get('/user/:usuario_id', async(req, res) => {
    try {
        const { usuario_id } = req.params;

        let limit = parseInt(req.query.limit, 10) || 50;
        let page = parseInt(req.query.page, 10) || 1;

        // Evitar valores inválidos
        if (limit < 1) limit = 50;
        if (limit > 100) limit = 100;

        if (page < 1) page = 1;

        const offset = (page - 1) * limit;


        // -------------------------------------------------
        // Verificar usuário
        // -------------------------------------------------

        const usuario = await User.findByPk(usuario_id);

        if (!usuario) {
            return res.status(404).json({
                success: false,
                message: 'Usuário não encontrado'
            });
        }


        // -------------------------------------------------
        // Buscar alertas
        // -------------------------------------------------

        const {
            count,
            rows: alerts
        } = await Alert.findAndCountAll({
            where: {
                usuario_id
            },

            include: [{
                model: User,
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
            message: 'Erro ao buscar alertas',
            error: error.message
        });
    }
});


// =====================================================
// PUT /api/alerts/:id/resolve
// Resolver alerta
// =====================================================

router.put('/:id/resolve', async(req, res) => {
    try {
        const { id } = req.params;


        // -------------------------------------------------
        // Buscar alerta
        // -------------------------------------------------

        const alert = await Alert.findByPk(id, {
            include: [{
                model: User,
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


        // -------------------------------------------------
        // Atualizar alerta
        // -------------------------------------------------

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
            message: 'Erro interno do servidor',
            error: error.message
        });
    }
});


module.exports = router;