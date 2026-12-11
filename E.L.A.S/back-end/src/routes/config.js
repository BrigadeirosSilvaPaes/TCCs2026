const express = require('express');
const { Config, User } = require('../models');
const authMiddleware = require('../middleware/auth');

const router = express.Router();


// =====================================================
// GET /api/config
// Buscar configurações do usuário logado
// =====================================================

router.get('/', authMiddleware, async(req, res) => {
    try {
        const user = await User.findByPk(req.user.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'Usuário não encontrado'
            });
        }

        const config = await Config.findOne({
            where: {
                usuario_id: req.user.id
            }
        });

        if (!config) {
            return res.json({
                success: true,
                data: {
                    usuario_id: user.id,
                    notificacoes: true,
                    modo_escuro: false,
                    compartilhar_localizacao: true,
                    idioma: 'pt-BR'
                }
            });
        }

        return res.json({
            success: true,
            data: config
        });

    } catch (error) {
        console.error('❌ Erro ao buscar configurações:', error);

        return res.status(500).json({
            success: false,
            message: 'Erro interno do servidor'
        });
    }
});


// =====================================================
// POST /api/config
// Salvar configurações do usuário logado
// =====================================================

router.post('/', authMiddleware, async(req, res) => {
    try {
        const {
            notificacoes,
            modo_escuro,
            compartilhar_localizacao = true,
            idioma = 'pt-BR'
        } = req.body;

        if (
            notificacoes === undefined ||
            modo_escuro === undefined
        ) {
            return res.status(400).json({
                success: false,
                message: 'Parâmetros incompletos'
            });
        }

        const user = await User.findByPk(req.user.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'Usuário não encontrado'
            });
        }

        // Garantir que sejam valores booleanos
        const notificacoesBoolean = Boolean(notificacoes);
        const modoEscuroBoolean = Boolean(modo_escuro);
        const compartilharBoolean = Boolean(compartilhar_localizacao);

        const idiomaLimpo = String(idioma || 'pt-BR').trim();

        const [config, created] = await Config.upsert({
            usuario_id: req.user.id,
            notificacoes: notificacoesBoolean,
            modo_escuro: modoEscuroBoolean,
            compartilhar_localizacao: compartilharBoolean,
            idioma: idiomaLimpo
        });

        return res.status(created ? 201 : 200).json({
            success: true,
            message: created ?
                'Configurações criadas com sucesso' :
                'Configurações atualizadas com sucesso',
            data: config
        });

    } catch (error) {
        console.error('❌ Erro ao salvar configurações:', error);

        return res.status(500).json({
            success: false,
            message: 'Erro interno do servidor'
        });
    }
});


module.exports = router;