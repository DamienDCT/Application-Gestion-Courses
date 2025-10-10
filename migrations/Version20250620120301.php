<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Auto-generated Migration: Please modify to your needs!
 */
final class Version20250620120301 extends AbstractMigration
{
    public function getDescription(): string
    {
        return '';
    }

    public function up(Schema $schema): void
    {
        // this up() migration is auto-generated, please modify it to your needs
        $this->addSql(<<<'SQL'
            ALTER TABLE track DROP FOREIGN KEY FK_D6E3F8A6DA98BABB
        SQL);
        $this->addSql(<<<'SQL'
            DROP INDEX IDX_D6E3F8A6DA98BABB ON track
        SQL);
        $this->addSql(<<<'SQL'
            ALTER TABLE track CHANGE id_cup_id cup_id INT DEFAULT NULL
        SQL);
        $this->addSql(<<<'SQL'
            ALTER TABLE track ADD CONSTRAINT FK_D6E3F8A6FCAF0F56 FOREIGN KEY (cup_id) REFERENCES cup (id)
        SQL);
        $this->addSql(<<<'SQL'
            CREATE INDEX IDX_D6E3F8A6FCAF0F56 ON track (cup_id)
        SQL);
    }

    public function down(Schema $schema): void
    {
        // this down() migration is auto-generated, please modify it to your needs
        $this->addSql(<<<'SQL'
            ALTER TABLE track DROP FOREIGN KEY FK_D6E3F8A6FCAF0F56
        SQL);
        $this->addSql(<<<'SQL'
            DROP INDEX IDX_D6E3F8A6FCAF0F56 ON track
        SQL);
        $this->addSql(<<<'SQL'
            ALTER TABLE track CHANGE cup_id id_cup_id INT DEFAULT NULL
        SQL);
        $this->addSql(<<<'SQL'
            ALTER TABLE track ADD CONSTRAINT FK_D6E3F8A6DA98BABB FOREIGN KEY (id_cup_id) REFERENCES cup (id) ON UPDATE NO ACTION ON DELETE NO ACTION
        SQL);
        $this->addSql(<<<'SQL'
            CREATE INDEX IDX_D6E3F8A6DA98BABB ON track (id_cup_id)
        SQL);
    }
}
