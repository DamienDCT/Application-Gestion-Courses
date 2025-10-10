<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Auto-generated Migration: Please modify to your needs!
 */
final class Version20250620115941 extends AbstractMigration
{
    public function getDescription(): string
    {
        return '';
    }

    public function up(Schema $schema): void
    {
        // this up() migration is auto-generated, please modify it to your needs
        $this->addSql(<<<'SQL'
            ALTER TABLE cup ADD cup_name VARCHAR(255) NOT NULL, ADD cup_sprite VARCHAR(255) DEFAULT NULL
        SQL);
        $this->addSql(<<<'SQL'
            ALTER TABLE track ADD id_cup_id INT DEFAULT NULL, ADD track_name VARCHAR(255) NOT NULL, ADD track_sprite VARCHAR(255) DEFAULT NULL, ADD world_record INT DEFAULT NULL
        SQL);
        $this->addSql(<<<'SQL'
            ALTER TABLE track ADD CONSTRAINT FK_D6E3F8A6DA98BABB FOREIGN KEY (id_cup_id) REFERENCES cup (id)
        SQL);
        $this->addSql(<<<'SQL'
            CREATE INDEX IDX_D6E3F8A6DA98BABB ON track (id_cup_id)
        SQL);
    }

    public function down(Schema $schema): void
    {
        // this down() migration is auto-generated, please modify it to your needs
        $this->addSql(<<<'SQL'
            ALTER TABLE cup DROP cup_name, DROP cup_sprite
        SQL);
        $this->addSql(<<<'SQL'
            ALTER TABLE track DROP FOREIGN KEY FK_D6E3F8A6DA98BABB
        SQL);
        $this->addSql(<<<'SQL'
            DROP INDEX IDX_D6E3F8A6DA98BABB ON track
        SQL);
        $this->addSql(<<<'SQL'
            ALTER TABLE track DROP id_cup_id, DROP track_name, DROP track_sprite, DROP world_record
        SQL);
    }
}
