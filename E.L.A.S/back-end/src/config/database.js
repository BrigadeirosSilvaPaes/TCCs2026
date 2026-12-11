const { Sequelize } = require('sequelize');
require('dotenv').config();

const sequelize = new Sequelize(
    process.env.DB_NAME || 'elas',
    process.env.DB_USER || 'root',
    process.env.DB_PASS || '', {
        host: process.env.DB_HOST || 'localhost',
        port: process.env.DB_PORT || 3306,
        dialect: 'mysql',

        logging: process.env.NODE_ENV === 'development' ?
            console.log : false,

        pool: {
            max: 5,
            min: 0,
            acquire: 30000,
            idle: 10000
        },

        define: {
            timestamps: false
        }
    }
);

async function connectDB() {
    try {
        await sequelize.authenticate();

        console.log('✅ Conectado ao MySQL - Banco E.L.A.S.');

    } catch (error) {
        console.error(
            '❌ Erro ao conectar ao MySQL:',
            error.message
        );

        process.exit(1);
    }
}

module.exports = {
    sequelize,
    connectDB
};