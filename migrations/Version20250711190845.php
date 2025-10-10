<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Auto-generated Migration: Please modify to your needs!
 */
final class Version20250711190845 extends AbstractMigration
{
    public function getDescription(): string
    {
        return '';
    }

    public function up(Schema $schema): void
    {
        // this up() migration is auto-generated, please modify it to your needs
        $this->addSql(<<<'SQL'
            CREATE TABLE `character` (id INT AUTO_INCREMENT NOT NULL, name VARCHAR(255) NOT NULL, sprite_path VARCHAR(255) NOT NULL, PRIMARY KEY(id)) DEFAULT CHARACTER SET utf8mb4 COLLATE `utf8mb4_unicode_ci` ENGINE = InnoDB
        SQL);
        $this->addSql(<<<'SQL'
            CREATE TABLE kart (id INT AUTO_INCREMENT NOT NULL, name VARCHAR(255) NOT NULL, sprite_path VARCHAR(255) NOT NULL, PRIMARY KEY(id)) DEFAULT CHARACTER SET utf8mb4 COLLATE `utf8mb4_unicode_ci` ENGINE = InnoDB
        SQL);
        $this->addSql(<<<'SQL'
            ALTER TABLE personal_best ADD kart_id INT NOT NULL, ADD charac_id INT NOT NULL
        SQL);
        $this->addSql(<<<'SQL'
            ALTER TABLE personal_best ADD CONSTRAINT FK_9C077172293A83D8 FOREIGN KEY (kart_id) REFERENCES kart (id)
        SQL);
        $this->addSql(<<<'SQL'
            ALTER TABLE personal_best ADD CONSTRAINT FK_9C077172FF03E368 FOREIGN KEY (charac_id) REFERENCES `character` (id)
        SQL);
        $this->addSql(<<<'SQL'
            CREATE INDEX IDX_9C077172293A83D8 ON personal_best (kart_id)
        SQL);
        $this->addSql(<<<'SQL'
            CREATE INDEX IDX_9C077172FF03E368 ON personal_best (charac_id)
        SQL);
    }

    public function down(Schema $schema): void
    {
        // this down() migration is auto-generated, please modify it to your needs
        $this->addSql(<<<'SQL'
            ALTER TABLE personal_best DROP FOREIGN KEY FK_9C077172FF03E368
        SQL);
        $this->addSql(<<<'SQL'
            ALTER TABLE personal_best DROP FOREIGN KEY FK_9C077172293A83D8
        SQL);
        $this->addSql(<<<'SQL'
            DROP TABLE `character`
        SQL);
        $this->addSql(<<<'SQL'
            DROP TABLE kart
        SQL);
        $this->addSql(<<<'SQL'
            DROP INDEX IDX_9C077172293A83D8 ON personal_best
        SQL);
        $this->addSql(<<<'SQL'
            DROP INDEX IDX_9C077172FF03E368 ON personal_best
        SQL);
        $this->addSql(<<<'SQL'
            ALTER TABLE personal_best DROP kart_id, DROP charac_id
        SQL);
    }
}
