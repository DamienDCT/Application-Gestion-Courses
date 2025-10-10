<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Auto-generated Migration: Please modify to your needs!
 */
final class Version20250620124005 extends AbstractMigration
{
    public function getDescription(): string
    {
        return '';
    }

    public function up(Schema $schema): void
    {
        // this up() migration is auto-generated, please modify it to your needs
        $this->addSql(<<<'SQL'
            ALTER TABLE personal_best ADD track_id INT DEFAULT NULL, ADD time INT NOT NULL
        SQL);
        $this->addSql(<<<'SQL'
            ALTER TABLE personal_best ADD CONSTRAINT FK_9C0771725ED23C43 FOREIGN KEY (track_id) REFERENCES track (id)
        SQL);
        $this->addSql(<<<'SQL'
            CREATE INDEX IDX_9C0771725ED23C43 ON personal_best (track_id)
        SQL);
    }

    public function down(Schema $schema): void
    {
        // this down() migration is auto-generated, please modify it to your needs
        $this->addSql(<<<'SQL'
            ALTER TABLE personal_best DROP FOREIGN KEY FK_9C0771725ED23C43
        SQL);
        $this->addSql(<<<'SQL'
            DROP INDEX IDX_9C0771725ED23C43 ON personal_best
        SQL);
        $this->addSql(<<<'SQL'
            ALTER TABLE personal_best DROP track_id, DROP time
        SQL);
    }
}
