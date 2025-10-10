<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Auto-generated Migration: Please modify to your needs!
 */
final class Version20250629133449 extends AbstractMigration
{
    public function getDescription(): string
    {
        return '';
    }

    public function up(Schema $schema): void
    {
        // this up() migration is auto-generated, please modify it to your needs
        $this->addSql(<<<'SQL'
            ALTER TABLE personal_best ADD date DATE NOT NULL
        SQL);
        $this->addSql(<<<'SQL'
            ALTER TABLE personal_best ADD CONSTRAINT FK_9C077172A76ED395 FOREIGN KEY (user_id) REFERENCES user (id)
        SQL);
        $this->addSql(<<<'SQL'
            CREATE INDEX IDX_9C077172A76ED395 ON personal_best (user_id)
        SQL);
    }

    public function down(Schema $schema): void
    {
        // this down() migration is auto-generated, please modify it to your needs
        $this->addSql(<<<'SQL'
            ALTER TABLE personal_best DROP FOREIGN KEY FK_9C077172A76ED395
        SQL);
        $this->addSql(<<<'SQL'
            DROP INDEX IDX_9C077172A76ED395 ON personal_best
        SQL);
        $this->addSql(<<<'SQL'
            ALTER TABLE personal_best DROP date
        SQL);
    }
}
