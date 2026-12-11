const User = require('./User');
const Config = require('./Config');
const Alert = require('./Alert');

// Associação: usuário possui uma configuração
User.hasOne(Config, {
    foreignKey: 'usuario_id',
    as: 'configuracao'
});

// Associação: usuário possui vários alertas
User.hasMany(Alert, {
    foreignKey: 'usuario_id',
    as: 'alertas'
});

// Associação: configuração pertence a um usuário
Config.belongsTo(User, {
    foreignKey: 'usuario_id',
    as: 'usuario'
});

// Associação: alerta pertence a um usuário
Alert.belongsTo(User, {
    foreignKey: 'usuario_id',
    as: 'usuario'
});

module.exports = {
    User,
    Config,
    Alert
};