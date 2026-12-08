-- Removido CREATE DATABASE e USE pois o banco já é selecionado no phpMyAdmin

-- Tabela principal dos relatos
CREATE TABLE IF NOT EXISTS relatos (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    texto TEXT NOT NULL,
    codigo_edicao_hash VARCHAR(64) NULL,
    -- ORIGINAL PRESERVADO: data_hora DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
    data_hora DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    editado_em DATETIME NULL
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;

-- Tabela das fotos anexadas aos relatos
CREATE TABLE IF NOT EXISTS fotos_relatos (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    relato_id INT UNSIGNED NOT NULL,
    nome_arquivo VARCHAR(255) NOT NULL,
    caminho_arquivo VARCHAR(500) NOT NULL,
    data_hora DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_fotos_relato
        FOREIGN KEY (relato_id)
        REFERENCES relatos(id)
        ON DELETE CASCADE
        ON UPDATE CASCADE,

    INDEX idx_fotos_relato (relato_id)
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;