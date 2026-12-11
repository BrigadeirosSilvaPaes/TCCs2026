const { sequelize } = require('./database');
const { User, Config, Alert } = require('../models');


// =====================================================
// SETUP DO BANCO E.L.A.S.
// MySQL + Sequelize
// =====================================================

async function setupDatabase() {
    try {
        console.log('🚀 Iniciando setup do banco E.L.A.S...');

        // -------------------------------------------------
        // 1. Testar conexão com o MySQL
        // -------------------------------------------------

        await sequelize.authenticate();

        console.log('✅ Conectado ao MySQL');


        // -------------------------------------------------
        // 2. Verificar se as tabelas existem
        // -------------------------------------------------

        const [results] = await sequelize.query(`
      SELECT TABLE_NAME
      FROM information_schema.tables
      WHERE table_schema = DATABASE()
      AND table_name IN (
        'usuarios',
        'configuracoes',
        'alertas'
      )
      ORDER BY TABLE_NAME;
    `);

        console.log('');
        console.log('📊 Tabelas encontradas:');

        if (results.length === 0) {
            console.log('   ⚠️ Nenhuma tabela encontrada.');
            console.log('   Execute o script SQL do banco E.L.A.S. primeiro.');
        } else {
            results.forEach((table) => {
                console.log(`   - ${table.TABLE_NAME}`);
            });
        }


        // -------------------------------------------------
        // 3. Verificar estrutura dos Models
        // -------------------------------------------------

        console.log('');
        console.log('🔍 Models carregados:');
        console.log(`   - User: ${User ? 'OK' : 'ERRO'}`);
        console.log(`   - Config: ${Config ? 'OK' : 'ERRO'}`);
        console.log(`   - Alert: ${Alert ? 'OK' : 'ERRO'}`);


        // -------------------------------------------------
        // 4. Verificar quantidade de registros
        // -------------------------------------------------

        const totalUsuarios = await User.count();
        const totalConfiguracoes = await Config.count();
        const totalAlertas = await Alert.count();

        console.log('');
        console.log('📈 Dados atuais do banco:');
        console.log(`   👤 Usuários: ${totalUsuarios}`);
        console.log(`   ⚙️ Configurações: ${totalConfiguracoes}`);
        console.log(`   🚨 Alertas: ${totalAlertas}`);


        // -------------------------------------------------
        // 5. Criar usuário de teste somente se necessário
        // -------------------------------------------------

        if (totalUsuarios === 0) {
            console.log('');
            console.log('🧪 Nenhum usuário encontrado.');
            console.log('   O banco está pronto para receber o cadastro pelo aplicativo.');
        }


        // -------------------------------------------------
        // 6. Mostrar tabelas do banco
        // -------------------------------------------------

        const [tables] = await sequelize.query(`
      SHOW TABLES;
    `);

        console.log('');
        console.log('📚 Tabelas existentes no banco E.L.A.S.:

            tables.forEach((table) => {
                const tableName = Object.values(table)[0];
                console.log(`   - ${tableName}`);
            });


            // -------------------------------------------------
            // FINALIZAÇÃO
            // -------------------------------------------------

            console.log(''); console.log('🎉 Setup do banco E.L.A.S. concluído com sucesso!'); console.log('🗄️ Banco utilizado: MySQL'); console.log('🔧 ORM: Sequelize');

        }
        catch (error) {
            console.error('');
            console.error('❌ Erro no setup do banco E.L.A.S.:');
            console.error(error.message);

            if (error.original) {
                console.error('Detalhes:', error.original.message);
            }

            process.exit(1);

        } finally {
            await sequelize.close();
            console.log('🔌 Conexão com o MySQL fechada');
        }
    }


    // Executar setup
    setupDatabase();