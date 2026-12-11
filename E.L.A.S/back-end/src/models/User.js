const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const bcrypt = require('bcryptjs');

const User = sequelize.define(
    'User', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },

        nome: {
            type: DataTypes.STRING(255),
            allowNull: false,
            validate: {
                notEmpty: {
                    msg: 'O nome é obrigatório'
                }
            }
        },

        nome_social: {
            type: DataTypes.STRING(255),
            allowNull: true,
            defaultValue: ''
        },

        cpf: {
            type: DataTypes.CHAR(11),
            allowNull: false,
            unique: true,
            validate: {
                notEmpty: {
                    msg: 'O CPF é obrigatório'
                },
                len: {
                    args: [11, 11],
                    msg: 'O CPF deve possuir 11 números'
                }
            }
        },

        telefone: {
            type: DataTypes.STRING(20),
            allowNull: false,
            unique: true
        },

        email: {
            type: DataTypes.STRING(255),
            allowNull: true,
            unique: true,
            validate: {
                isEmail: {
                    msg: 'Email inválido'
                }
            }
        },

        cuidador: {
            type: DataTypes.STRING(255),
            allowNull: true,
            defaultValue: ''
        },

        numero_medida: {
            type: DataTypes.STRING(50),
            allowNull: false,
            unique: true
        },

        senha: {
            type: DataTypes.STRING(255),
            allowNull: false
        },

        ativo: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: true
        },

        criado_em: {
            type: DataTypes.DATE,
            allowNull: false,
            defaultValue: DataTypes.NOW
        },

        atualizado_em: {
            type: DataTypes.DATE,
            allowNull: false,
            defaultValue: DataTypes.NOW
        }
    }, {
        tableName: 'usuarios',

        // O banco já possui criado_em e atualizado_em
        timestamps: true,
        createdAt: 'criado_em',
        updatedAt: 'atualizado_em',

        hooks: {
            // Criptografar senha ao criar usuário
            beforeCreate: async(user) => {
                if (user.senha) {
                    user.senha = await bcrypt.hash(user.senha, 12);
                }
            },

            // Criptografar senha caso ela seja alterada
            beforeUpdate: async(user) => {
                if (user.changed('senha')) {
                    user.senha = await bcrypt.hash(user.senha, 12);
                }
            }
        }
    }
);


// Verificar senha
User.prototype.validarSenha = async function(senha) {
    return await bcrypt.compare(senha, this.senha);
};


// Não enviar a senha para o frontend
User.prototype.toJSON = function() {
    const values = {...this.get() };

    delete values.senha;

    return values;
};


module.exports = User;