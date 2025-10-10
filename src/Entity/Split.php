<?php

namespace App\Entity;

use App\Repository\SplitRepository;
use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity(repositoryClass: SplitRepository::class)]
class Split
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    #[ORM\ManyToOne(inversedBy: 'splits')]
    #[ORM\JoinColumn(nullable: false)]
    private ?PersonalBest $personalBest = null;

    #[ORM\Column]
    private ?int $time = null;

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getPersonalBest(): ?PersonalBest
    {
        return $this->personalBest;
    }

    public function setPersonalBest(?PersonalBest $personalBest): static
    {
        $this->personalBest = $personalBest;

        return $this;
    }

    public function getTime(): ?int
    {
        return $this->time;
    }

    public function setTime(int $time): static
    {
        $this->time = $time;

        return $this;
    }
}
