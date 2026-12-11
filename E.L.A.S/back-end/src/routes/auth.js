const express = require('express');
const { Sequelize } = require('sequelize');
const jwt = require('jsonwebtoken');
const { User } = require('../models');

const router = express.Router();


// =====================================================
// POST /api/auth/register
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

        if (!nome || !cpf || !telefone || !numeroMedida || !senha) {
            return res.status(400).json({
                success: false,
                message: 'Dados obrigatórios incompletos'
            });
        }

        const cpfLimpo = String(cpf).replace(/\D/g, '');
        const telefoneLimpo = String(telefone).trim();
        const numeroMedidaLimpo = String(numeroMedida).trim();

        if (cpfLimpo.length !== 11) {
            return res.status(400).json({
                success: false,
                message: 'CPF deve possuir 11 números'
            });
        }

        if (senha.length < 6) {
            return res.status(400).json({
                success: false,
                message: 'A senha deve possuir pelo menos 6 caracteres'
            });
        }

        // Verificar duplicidade
        const existingUser = await User.findOne({
            where: {
                [Sequelize.Op.or]: [
                    { cpf: cpfLimpo },
                    { telefone: telefoneLimpo },
                    { numero_medida: numeroMedidaLimpo }
                ]
            }
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: 'CPF, telefone ou número da medida já cadastrado'
            });
        }

        const user = await User.create({
            nome: nome.trim(),
            nome_social: String(nomeSocial || '').trim(),
            cpf: cpfLimpo,
            telefone: telefoneLimpo,
            email: email ? String(email).trim() : null,
            cuidador: String(cuidador || '').trim(),
            numero_medida: numeroMedidaLimpo,
            senha
        });

        return res.status(201).json({
            success: true,
            message: 'Cadastro realizado com sucesso',
            user: user.toJSON()
        });

    } catch (error) {
        console.error('❌ Erro no cadastro:', error);

        if (error.name === 'SequelizeUniqueConstraintError') {
            return res.status(409).json({
                success: false,
                message: 'CPF, telefone, email ou número da medida já cadastrado'
            });
        }

        return res.status(500).json({
            success: false,
            message: 'Erro ao cadastrar'
        });
    }
});


// =====================================================
// POST /api/auth/login
// =====================================================

router.post('/login', async(req, res) => {
    try {
        const { usuario, senha } = req.body;

        if (!usuario || !senha) {
            return res.status(400).json({
                success: false,
                message: 'Usuário e senha são obrigatórios'
            });
        }

        const usuarioLimpo = String(usuario).trim();

        const user = await User.findOne({
            where: {
                [Sequelize.Op.or]: [
                    { cpf: usuarioLimpo },
                    { numero_medida: usuarioLimpo }
                ]
            }
        });

        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Usuário ou senha inválidos'
            });
        }

        // Verificar se a conta está ativa
        if (!user.ativo) {
            return res.status(403).json({
                success: false,
                message: 'Usuário inativo'
            });
        }

        // Verificar senha com Bcrypt
        const isPasswordValid = await user.validarSenha(senha);

        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: 'Usuário ou senha inválidos'
            });
        }

        // Verificar se JWT_SECRET está configurado
        if (!process.env.JWT_SECRET) {
            console.error('❌ JWT_SECRET não configurado no arquivo .env');

            return res.status(500).json({
                success: false,
                message: 'Configuração de autenticação não encontrada'
            });
        }

        // Gerar token JWT
        const token = jwt.sign({
                userId: user.id
            },
            process.env.JWT_SECRET, {
                expiresIn: '7d'
            }
        );

        return res.json({
            success: true,
            message: 'Login efetuado com sucesso!',
            token,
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
// =====================================================

router.post('/forgot-password', async(req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                success: false,
                message: 'Email não informado'
            });
        }

        const user = await User.findOne({
            where: { email: String(email).trim() }
        });

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'Nenhum usuário encontrado com este email'
            });
        }

        // Para demonstração do TCC
        console.log(`📧 Solicitação de recuperação para: ${email}`);

        return res.json({
            success: true,
            message: `Um email de recuperação foi enviado para ${email}`
        });

    } catch (error) {
        console.error('❌ Erro ao recuperar senha:', error);

        return res.status(500).json({
            success: false,
            message: 'Erro interno do servidor'
        });
    }
});


module.exports = router;