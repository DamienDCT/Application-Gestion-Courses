<?php
// src/Command/InitKartsCharactersCommand.php
namespace App\Command;

use App\Entity\Character;
use App\Entity\Kart;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Component\Console\Attribute\AsCommand;
use Symfony\Component\Console\Input\InputInterface;
use Symfony\Component\Console\Output\OutputInterface;
use Symfony\Component\Console\Command\Command;
use Symfony\Component\Filesystem\Filesystem;

#[AsCommand(name: 'app:init-karts-characters')]
class InitKartsCharactersCommand extends Command
{
    public function __construct(
        private EntityManagerInterface $em,
    ) {
        parent::__construct();
    }

    protected function execute(InputInterface $input, OutputInterface $output): int
    {
        $fs = new Filesystem();

        // Characters
        $charDir = __DIR__ . '/../../init_sprites/characters';
        $destCharDir = __DIR__ . '/../../public/uploads/sprites/characters';
        $fs->mkdir($destCharDir);

        foreach (glob("$charDir/*.png") as $file) {
            $filename = basename($file);
            $fs->copy($file, "$destCharDir/$filename", true);

            $character = new Character();
           // $character->setName(pathinfo($filename, PATHINFO_FILENAME));

            $name = pathinfo($filename, PATHINFO_FILENAME);

            // On récupère le nom du sprite sans l'extension
            // et on le formate pour la base de données
            $name = explode('.png', $name)[0]; 
            $name = explode('_', $name); 
            $finalNameDatabase = "";
            foreach($name as $part) {
                $part = trim($part);
                $finalNameDatabase .= ucfirst($part) . ' '; 
            }
         //   $output->writeln("Processing character: $finalNameDatabase");
            $character->setName($finalNameDatabase);
            $character->setSpritePath("/uploads/sprites/characters/$filename");

            $this->em->persist($character);
        }

        // Karts
        $kartDir = __DIR__ . '/../../init_sprites/karts';
        $destKartDir = __DIR__ . '/../../public/uploads/sprites/karts';
        $fs->mkdir($destKartDir);

        foreach (glob("$kartDir/*.png") as $file) {
            $filename = basename($file);
            $fs->copy($file, "$destKartDir/$filename", true);

            $kart = new Kart();
           // $kart->setName(pathinfo($filename, PATHINFO_FILENAME));
            $kart->setSpritePath("/uploads/sprites/karts/$filename");

            // On récupère le nom du sprite sans l'extension
            // et on le formate pour la base de données
            $name = pathinfo($filename, PATHINFO_FILENAME);
            $name = explode('.png', $name)[0]; 
            $name = explode('_', $name); 
            $finalNameDatabase = "";
            foreach($name as $part) {
                $part = trim($part);
                $finalNameDatabase .= ucfirst($part) . ' '; 
            }
            $kart->setName($finalNameDatabase);

            $this->em->persist($kart);
        }

        $this->em->flush();

        $output->writeln('<info>Personnages et karts ajoutés avec succès.</info>');
        return Command::SUCCESS;
    }
}