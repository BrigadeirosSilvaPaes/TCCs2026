-- MIGRAÇÃO IDEMPOTENTE — sistema de tokens mágicos.
-- Executar no banco de dados selecionado no phpMyAdmin, após backup.
-- Mantém relatos legados sem token; não gera tokens retroativamente.
-- Usa information_schema para adicionar somente colunas ausentes.

SET @tem_codigo_edicao_hash = (
    SELECT COUNT(*) FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'relatos'
      AND COLUMN_NAME = 'codigo_edicao_hash'
);
SET @ddl_codigo_edicao_hash = IF(
    @tem_codigo_edicao_hash = 0,
    'ALTER TABLE `relatos` ADD COLUMN `codigo_edicao_hash` VARCHAR(64) NULL AFTER `texto`',
    'SELECT ''codigo_edicao_hash ja existe'' AS mensagem'
);
PREPARE stmt_codigo_edicao_hash FROM @ddl_codigo_edicao_hash;
EXECUTE stmt_codigo_edicao_hash;
DEALLOCATE PREPARE stmt_codigo_edicao_hash;

SET @tem_editado_em = (
    SELECT COUNT(*) FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'relatos'
      AND COLUMN_NAME = 'editado_em'
);
SET @ddl_editado_em = IF(
    @tem_editado_em = 0,
    'ALTER TABLE `relatos` ADD COLUMN `editado_em` DATETIME NULL AFTER `data_hora`',
    'SELECT ''editado_em ja existe'' AS mensagem'
);
PREPARE stmt_editado_em FROM @ddl_editado_em;
EXECUTE stmt_editado_em;
DEALLOCATE PREPARE stmt_editado_em;
