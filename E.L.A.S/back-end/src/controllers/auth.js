const express = require('express');
const { Sequelize } = require('sequelize');
const { User } = require('../models');

const router = express.Router();


// =====================================================
// POST /api/auth/register
// Cadastro de usuário
// =====================================================

router.post('/register', async(req, res) => {
    try {
        const {
            nome,
            cpf,
            telefone,
            numeroMedida,
            senha,
            nomeSocial = '',
            cuidador = '',
            email = null
        } = req.body;


        // -------------------------------------------------
        // Validação dos campos obrigatórios
        // -------------------------------------------------

        if (!nome ||
            !cpf ||
            !telefone ||
            !numeroMedida ||
            !senha
        ) {
            return res.status(400).json({
                success: false,
                message: 'Dados obrigatórios incompletos'
            });
        }


        // -------------------------------------------------
        // Verificar duplicidade
        // -------------------------------------------------

        const existingUser = await User.findOne({
            where: {
                [Sequelize.Op.or]: [
                    { cpf },
                    { telefone },
                    { numero_medida: numeroMedida }
                ]
            }
        });


        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: 'CPF, telefone ou número da medida já cadastrado'
            });
        }


        // -------------------------------------------------
        // Criar usuário
        // -------------------------------------------------

        const user = await User.create({
            nome,
            nome_social: nomeSocial,
            cpf,
            telefone,
            email,
            cuidador,
            numero_medida: numeroMedida,
            senha
        });


        return res.status(201).json({
            success: true,
            message: 'Cadastro realizado com sucesso',
            user: user.toJSON()
        });

    } catch (error) {
        console.error('❌ Erro no cadastro:', error);


        // Erro de campo UNIQUE
        if (error.name === 'SequelizeUniqueConstraintError') {
            return res.status(409).json({
                success: false,
                message: 'CPF, telefone, email ou número da medida já cadastrado'
            });
        }


        return res.status(500).json({
            success: false,
            message: 'Erro ao cadastrar usuário'
        });
    }
});


// =====================================================
// POST /api/auth/login
// Login
// =====================================================

router.post('/login', async(req, res) => {
    try {
        const {
            usuario,
            senha
        } = req.body;


        // -------------------------------------------------
        // Validação
        // -------------------------------------------------

        if (!usuario || !senha) {
            return res.status(400).json({
                success: false,
                message: 'Usuário e senha são obrigatórios'
            });
        }


        // -------------------------------------------------
        // Buscar por CPF ou número da medida
        // -------------------------------------------------

        const user = await User.findOne({
            where: {
                [Sequelize.Op.or]: [
                    { cpf: usuario },
                    { numero_medida: usuario }
                ]
            }
        });


        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Usuário ou senha inválidos'
            });
        }


        // -------------------------------------------------
        // Verificar se a conta está ativa
        // -------------------------------------------------

        if (!user.ativo) {
            return res.status(403).json({
                success: false,
                message: 'Usuário inativo'
            });
        }


        // -------------------------------------------------
        // Verificar senha
        // -------------------------------------------------

        const isPasswordValid = await user.validarSenha(senha);


        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: 'Usuário ou senha inválidos'
            });
        }


        // -------------------------------------------------
        // Resposta
        // -------------------------------------------------

        return res.json({
            success: true,
            message: 'Login efetuado com sucesso!',
            user: user.toJSON()
        });

    } catch (error) {
        console.error('❌ Erro no login:', error);

        return res.status(500).json({
            success: false,
            message: 'Erro interno do servidor'
        });
    }
});


// =====================================================
// POST /api/auth/forgot-password
// Recuperação de senha
// =====================================================

router.post('/forgot-password', async(req, res) => {
    try {
        const { email } = req.body;


        // -------------------------------------------------
        // Validação
        // -------------------------------------------------

        if (!email) {
            return res.status(400).json({
                success: false,
                message: 'Email não informado'
            });
        }


        // -------------------------------------------------
        // Buscar usuário
        // -------------------------------------------------

        const user = await User.findOne({
            where: {
                email
            }
        });


        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'Nenhum usuário encontrado com este email'
            });
        }


        // -------------------------------------------------
        // Demonstração
        // -------------------------------------------------

        console.log(
            `📧 Solicitação de recuperação para: ${email}`
        );


        return res.json({
            success: true,
            message: `Um email de recuperação foi enviado para ${email}`
        });

    } catch (error) {
        console.error(
            '❌ Erro ao recuperar senha:',
            error
        );

        return res.status(500).json({
            success: false,
            message: 'Erro interno do servidor'
        });
    }
});


module.exports = router;