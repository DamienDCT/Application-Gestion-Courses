<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Auto-generated Migration: Please modify to your needs!
 */
final class Version20250620124313 extends AbstractMigration
{
    public function getDescription(): string
    {
        return '';
    }

    public function up(Schema $schema): void
    {
        // this up() migration is auto-generated, please modify it to your needs
        $this->addSql(<<<'SQL'
            ALTER TABLE split ADD personal_best_id INT NOT NULL
        SQL);
        $this->addSql(<<<'SQL'
            ALTER TABLE split ADD CONSTRAINT FK_B1F59A119974A486 FOREIGN KEY (personal_best_id) REFERENCES personal_best (id)
        SQL);
        $this->addSql(<<<'SQL'
            CREATE INDEX IDX_B1F59A119974A486 ON split (personal_best_id)
        SQL);
    }

    public function down(Schema $schema): void
    {
        // this down() migration is auto-generated, please modify it to your needs
        $this->addSql(<<<'SQL'
            ALTER TABLE split DROP FOREIGN KEY FK_B1F59A119974A486
        SQL);
        $this->addSql(<<<'SQL'
            DROP INDEX IDX_B1F59A119974A486 ON split
        SQL);
        $this->addSql(<<<'SQL'
            ALTER TABLE split DROP personal_best_id
        SQL);
    }
}
