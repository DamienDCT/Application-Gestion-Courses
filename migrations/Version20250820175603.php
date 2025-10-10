<?php

declare(strict_types=1);

namespace DoctrineMigrations;

use Doctrine\DBAL\Schema\Schema;
use Doctrine\Migrations\AbstractMigration;

/**
 * Auto-generated Migration: Please modify to your needs!
 */
final class Version20250820175603 extends AbstractMigration
{
    public function getDescription(): string
    {
        return '';
    }

    public function up(Schema $schema): void
    {
        // this up() migration is auto-generated, please modify it to your needs
        $this->addSql(<<<'SQL'
            ALTER TABLE user ADD preferred_kart_id INT DEFAULT NULL, ADD preferred_character_id INT DEFAULT NULL, ADD preferred_map_id INT DEFAULT NULL
        SQL);
        $this->addSql(<<<'SQL'
            ALTER TABLE user ADD CONSTRAINT FK_8D93D64983C9A907 FOREIGN KEY (preferred_kart_id) REFERENCES kart (id)
        SQL);
        $this->addSql(<<<'SQL'
            ALTER TABLE user ADD CONSTRAINT FK_8D93D6493676804D FOREIGN KEY (preferred_character_id) REFERENCES `character` (id)
        SQL);
        $this->addSql(<<<'SQL'
            ALTER TABLE user ADD CONSTRAINT FK_8D93D649AAA3DF0A FOREIGN KEY (preferred_map_id) REFERENCES track (id)
        SQL);
        $this->addSql(<<<'SQL'
            CREATE INDEX IDX_8D93D64983C9A907 ON user (preferred_kart_id)
        SQL);
        $this->addSql(<<<'SQL'
            CREATE INDEX IDX_8D93D6493676804D ON user (preferred_character_id)
        SQL);
        $this->addSql(<<<'SQL'
            CREATE INDEX IDX_8D93D649AAA3DF0A ON user (preferred_map_id)
        SQL);
    }

    public function down(Schema $schema): void
    {
        // this down() migration is auto-generated, please modify it to your needs
        $this->addSql(<<<'SQL'
            ALTER TABLE user DROP FOREIGN KEY FK_8D93D64983C9A907
        SQL);
        $this->addSql(<<<'SQL'
            ALTER TABLE user DROP FOREIGN KEY FK_8D93D6493676804D
        SQL);
        $this->addSql(<<<'SQL'
            ALTER TABLE user DROP FOREIGN KEY FK_8D93D649AAA3DF0A
        SQL);
        $this->addSql(<<<'SQL'
            DROP INDEX IDX_8D93D64983C9A907 ON user
        SQL);
        $this->addSql(<<<'SQL'
            DROP INDEX IDX_8D93D6493676804D ON user
        SQL);
        $this->addSql(<<<'SQL'
            DROP INDEX IDX_8D93D649AAA3DF0A ON user
        SQL);
        $this->addSql(<<<'SQL'
            ALTER TABLE user DROP preferred_kart_id, DROP preferred_character_id, DROP preferred_map_id
        SQL);
    }
}
