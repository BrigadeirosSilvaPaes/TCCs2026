const express = require('express');
const { User } = require('../models');

const router = express.Router();


// =====================================================
// PUT /api/profile
// Atualizar perfil do usuário logado
// =====================================================

router.put('/', async(req, res) => {
    try {
        const {
            nome,
            nome_social,
            telefone
        } = req.body;

        if (!nome || !nome_social || !telefone) {
            return res.status(400).json({
                success: false,
                message: 'Dados incompletos'
            });
        }

        const nomeLimpo = String(nome).trim();
        const nomeSocialLimpo = String(nome_social).trim();
        const telefoneLimpo = String(telefone).trim();

        if (!nomeLimpo || !nomeSocialLimpo || !telefoneLimpo) {
            return res.status(400).json({
                success: false,
                message: 'Os campos não podem estar vazios'
            });
        }

        // Verificar se o telefone já pertence a outro usuário
        const telefoneExistente = await User.findOne({
            where: {
                telefone: telefoneLimpo
            }
        });

        if (
            telefoneExistente &&
            telefoneExistente.id !== req.user.id
        ) {
            return res.status(409).json({
                success: false,
                message: 'Este telefone já está cadastrado'
            });
        }

        const [updated] = await User.update({
            nome: nomeLimpo,
            nome_social: nomeSocialLimpo,
            telefone: telefoneLimpo
        }, {
            where: {
                id: req.user.id
            }
        });

        if (!updated) {
            return res.status(404).json({
                success: false,
                message: 'Usuário não encontrado'
            });
        }

        // Buscar novamente para retornar os dados atualizados
        const user = await User.findByPk(req.user.id);

        return res.json({
            success: true,
            message: 'Perfil atualizado com sucesso',
            user: user.toJSON()
        });

    } catch (error) {
        console.error('❌ Erro ao atualizar perfil:', error);

        if (error.name === 'SequelizeUniqueConstraintError') {
            return res.status(409).json({
                success: false,
                message: 'Este telefone já está cadastrado'
            });
        }

        return res.status(500).json({
            success: false,
            message: 'Erro ao atualizar perfil'
        });
    }
});


// =====================================================
// GET /api/profile
// Buscar perfil do usuário logado
// =====================================================

router.get('/', async(req, res) => {
    try {
        const user = await User.findByPk(req.user.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'Usuário não encontrado'
            });
        }

        return res.json({
            success: true,
            user: user.toJSON()
        });

    } catch (error) {
        console.error('❌ Erro ao buscar perfil:', error);

        return res.status(500).json({
            success: false,
            message: 'Erro interno do servidor'
        });
    }
});


// =====================================================
// GET /api/profile/:id
// Buscar perfil por ID
// =====================================================

router.get('/:id', async(req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                success: false,
                message: 'ID de usuário inválido'
            });
        }

        const user = await User.findByPk(id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'Usuário não encontrado'
            });
        }

        return res.json({
            success: true,
            user: user.toJSON()
        });

    } catch (error) {
        console.error('❌ Erro ao buscar perfil:', error);

        return res.status(500).json({
            success: false,
            message: 'Erro interno do servidor'
        });
    }
});


module.exports = router;