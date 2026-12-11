const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Alert = sequelize.define(
    'Alert', {
        id: {
            type: DataTypes.BIGINT,
            primaryKey: true,
            autoIncrement: true
        },

        usuario_id: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: 'usuarios',
                key: 'id'
            }
        },

        tipo_alerta: {
            type: DataTypes.ENUM(
                'emergencia',
                'sos',
                'perigo'
            ),
            allowNull: false,
            defaultValue: 'sos'
        },

        numero_medida: {
            type: DataTypes.STRING(50),
            allowNull: false
        },

        latitude: {
            type: DataTypes.DECIMAL(10, 8),
            allowNull: false
        },

        longitude: {
            type: DataTypes.DECIMAL(11, 8),
            allowNull: false
        },

        mensagem: {
            type: DataTypes.TEXT,
            allowNull: true
        },

        status: {
            type: DataTypes.ENUM(
                'ativo',
                'cancelado',
                'resolvido'
            ),
            allowNull: false,
            defaultValue: 'ativo'
        },

        criado_em: {
            type: DataTypes.DATE,
            allowNull: false,
            defaultValue: DataTypes.NOW
        },

        resolvido_em: {
            type: DataTypes.DATE,
            allowNull: true
        }
    }, {
        tableName: 'alertas',
        timestamps: false
    }
);

// Associação com usuário
Alert.associate = function(models) {
    Alert.belongsTo(models.User, {
        foreignKey: 'usuario_id',
        as: 'usuario'
    });
};

module.exports = Alert;