const express = require('express');
const { User } = require('../models');

const router = express.Router();

// PUT /api/profile
router.put('/', async(req, res) => {
    try {
        const {
            cpf,
            nome,
            nome_social,
            telefone
        } = req.body;

        if (!cpf || !nome || !nome_social || !telefone) {
            return res.status(400).json({
                success: false,
                message: 'Dados incompletos'
            });
        }

        const nomeLimpo = nome.trim();
        const nomeSocialLimpo = nome_social.trim();
        const telefoneLimpo = telefone.trim();

        if (!nomeLimpo || !nomeSocialLimpo || !telefoneLimpo) {
            return res.status(400).json({
                success: false,
                message: 'Os campos não podem estar vazios'
            });
        }

        // Verificar se o usuário existe
        const user = await User.findOne({
            where: { cpf }
        });

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'CPF não encontrado'
            });
        }

        // Verificar se o telefone já pertence a outro usuário
        const telefoneExistente = await User.findOne({
            where: { telefone: telefoneLimpo }
        });

        if (telefoneExistente && telefoneExistente.id !== user.id) {
            return res.status(409).json({
                success: false,
                message: 'Este telefone já está cadastrado'
            });
        }

        // Atualizar usuário
        await User.update({
            nome: nomeLimpo,
            nome_social: nomeSocialLimpo,
            telefone: telefoneLimpo
        }, {
            where: { cpf }
        });

        // Buscar usuário atualizado
        const userAtualizado = await User.findOne({
            where: { cpf }
        });

        return res.json({
            success: true,
            message: 'Perfil atualizado com sucesso',
            user: userAtualizado.toJSON()
        });

    } catch (error) {
        console.error('❌ Erro ao atualizar perfil:', error);

        if (error.name === 'SequelizeUniqueConstraintError') {
            return res.status(409).json({
                success: false,
                message: 'CPF, telefone ou email já cadastrado'
            });
        }

        return res.status(500).json({
            success: false,
            message: 'Erro ao atualizar perfil'
        });
    }
});


// GET /api/profile/:id
router.get('/:id', async(req, res) => {
    try {
        const { id } = req.params;

        if (!id || isNaN(Number(id))) {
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