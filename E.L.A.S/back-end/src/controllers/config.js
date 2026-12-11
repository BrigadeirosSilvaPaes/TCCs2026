const express = require('express');
const { Config, User } = require('../models');

const router = express.Router();


// =====================================================
// GET /api/config/:usuario_id
// Buscar configurações do usuário
// =====================================================

router.get('/:usuario_id', async(req, res) => {
    try {
        const { usuario_id } = req.params;

        if (!usuario_id) {
            return res.status(400).json({
                success: false,
                message: 'Parâmetro usuario_id é obrigatório'
            });
        }

        // Verificar se o usuário existe
        const user = await User.findByPk(usuario_id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'Usuário não encontrado'
            });
        }

        const config = await Config.findOne({
            where: {
                usuario_id
            }
        });

        // Se ainda não houver configuração,
        // retornar os valores padrão
        if (!config) {
            return res.json({
                success: true,
                data: {
                    usuario_id: Number(usuario_id),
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
// Criar ou atualizar configurações
// =====================================================

router.post('/', async(req, res) => {
    try {
        const {
            usuario_id,
            notificacoes,
            modo_escuro,
            compartilhar_localizacao = true,
            idioma = 'pt-BR'
        } = req.body;


        // -------------------------------------------------
        // Validação
        // -------------------------------------------------

        if (!usuario_id ||
            notificacoes === undefined ||
            modo_escuro === undefined
        ) {
            return res.status(400).json({
                success: false,
                message: 'Parâmetros incompletos'
            });
        }


        // -------------------------------------------------
        // Verificar usuário
        // -------------------------------------------------

        const user = await User.findByPk(usuario_id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'Usuário não encontrado'
            });
        }


        // -------------------------------------------------
        // Criar ou atualizar configuração
        // -------------------------------------------------

        const [config, created] = await Config.upsert({
            usuario_id,
            notificacoes: Boolean(notificacoes),
            modo_escuro: Boolean(modo_escuro),
            compartilhar_localizacao: Boolean(
                compartilhar_localizacao
            ),
            idioma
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