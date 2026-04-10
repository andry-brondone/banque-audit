-- CreateTable
CREATE TABLE `utilisateur` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `username` VARCHAR(50) NOT NULL,
    `nom_complet` VARCHAR(100) NOT NULL,
    `password` VARCHAR(255) NOT NULL,
    `role` ENUM('admin', 'user') NOT NULL DEFAULT 'user',
    `actif` BOOLEAN NOT NULL DEFAULT true,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `utilisateur_username_key`(`username`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `client` (
    `num_compte` VARCHAR(50) NOT NULL,
    `nomclient` VARCHAR(100) NOT NULL,
    `solde` DECIMAL(15, 2) NOT NULL DEFAULT 0,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    PRIMARY KEY (`num_compte`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `retrait` (
    `num_retrait` INTEGER NOT NULL AUTO_INCREMENT,
    `num_compte` VARCHAR(50) NOT NULL,
    `num_cheque` VARCHAR(50) NOT NULL,
    `montant` DECIMAL(15, 2) NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    PRIMARY KEY (`num_retrait`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `audit_retrait` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `type_action` ENUM('INSERT', 'UPDATE', 'DELETE') NOT NULL,
    `date_action` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `num_retrait` INTEGER NOT NULL,
    `num_compte` VARCHAR(50) NULL,
    `nomclient` VARCHAR(100) NULL,
    `montant_ancien` DECIMAL(15, 2) NULL,
    `montant_nouv` DECIMAL(15, 2) NULL,
    `utilisateur_id` INTEGER NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `retrait` ADD CONSTRAINT `retrait_num_compte_fkey` FOREIGN KEY (`num_compte`) REFERENCES `client`(`num_compte`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `audit_retrait` ADD CONSTRAINT `audit_retrait_utilisateur_id_fkey` FOREIGN KEY (`utilisateur_id`) REFERENCES `utilisateur`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
