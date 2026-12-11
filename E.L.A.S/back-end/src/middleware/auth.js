const jwt = require('jsonwebtoken');
const { User } = require('../models');

const authMiddleware = async(req, res, next) => {
    try {
        // Pegar o token do cabeçalho Authorization
        const authHeader = req.header('Authorization');

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                success: false,
                message: 'Token de acesso não fornecido'
            });
        }

        const token = authHeader.replace('Bearer ', '').trim();

        if (!token) {
            return res.status(401).json({
                success: false,
                message: 'Token de acesso não fornecido'
            });
        }

        // Verificar se o JWT_SECRET está configurado
        if (!process.env.JWT_SECRET) {
            console.error('❌ JWT_SECRET não configurado no arquivo .env');

            return res.status(500).json({
                success: false,
                message: 'Configuração de autenticação não encontrada'
            });
        }

        // Validar o token
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        // Buscar o usuário no MySQL
        const user = await User.findByPk(decoded.userId);

        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Usuário não encontrado'
            });
        }

        // Verificar se o usuário está ativo
        if (!user.ativo) {
            return res.status(403).json({
                success: false,
                message: 'Usuário inativo'
            });
        }

        // Disponibilizar o usuário para as próximas rotas
        req.user = user;

        next();

    } catch (error) {
        console.error('❌ Erro na autenticação:', error.message);

        return res.status(401).json({
            success: false,
            message: 'Token inválido ou expirado'
        });
    }
};

module.exports = authMiddleware;