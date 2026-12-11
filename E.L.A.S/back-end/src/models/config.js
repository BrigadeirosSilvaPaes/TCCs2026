const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Config = sequelize.define(
    'Config', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },

        usuario_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
            unique: true,
            references: {
                model: 'usuarios',
                key: 'id'
            }
        },

        notificacoes: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: true
        },

        modo_escuro: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false
        },

        idioma: {
            type: DataTypes.STRING(10),
            allowNull: false,
            defaultValue: 'pt-BR'
        },

        compartilhar_localizacao: {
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
        tableName: 'configuracoes',
        timestamps: false
    }
);

// Associação com usuário
Config.associate = function(models) {
    Config.belongsTo(models.User, {
        foreignKey: 'usuario_id',
        as: 'usuario'
    });
};

module.exports = Config;