<?php

namespace App\Entity;

use App\Enum\PBStatut;
use App\Repository\PersonalBestRepository;
use Doctrine\Common\Collections\ArrayCollection;
use Doctrine\Common\Collections\Collection;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Serializer\Annotation\Groups;

#[ORM\Entity(repositoryClass: PersonalBestRepository::class)]
class PersonalBest
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    #[Groups(['track:read'])]
    private ?int $id = null;

    #[ORM\ManyToOne(inversedBy: 'personalBests')]
    private ?Track $track = null;

    #[ORM\Column]
    #[Groups(['track:read'])]
    private ?int $time = null;

    /**
     * @var Collection<int, Split>
     */
    #[ORM\OneToMany(targetEntity: Split::class, mappedBy: 'personalBest', orphanRemoval: true, cascade: ['persist'])]
    #[Groups(['track:read'])]
    private Collection $splits;

    #[ORM\ManyToOne(inversedBy: 'personalBests')]
    #[ORM\JoinColumn(nullable: false)]
    #[Groups(['track:read'])]
    private ?User $user = null;

    #[ORM\Column(type: Types::DATETIME_MUTABLE)]
    #[Groups(['track:read'])]
    private ?\DateTime $date = null;

    #[ORM\ManyToOne(inversedBy: 'personalBests')]
    #[ORM\JoinColumn(nullable: false)]
    private ?Kart $kart = null;

    #[ORM\ManyToOne(inversedBy: 'personalBests')]
    #[ORM\JoinColumn(nullable: false)]
    private ?Character $charac = null;

    #[ORM\Column(type: 'string', enumType: PBStatut::class)]
    private PBStatut $statut = PBStatut::PENDING;

    public function __construct()
    {
        $this->splits = new ArrayCollection();
    }

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getTrack(): ?Track
    {
        return $this->track;
    }

    public function setTrack(?Track $track): static
    {
        $this->track = $track;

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

    /**
     * @return Collection<int, Split>
     */
    public function getSplits(): Collection
    {
        return $this->splits;
    }

    public function addSplit(Split $split): static
    {
        if (!$this->splits->contains($split)) {
            $this->splits->add($split);
            $split->setPersonalBest($this);
        }

        return $this;
    }

    public function removeSplit(Split $split): static
    {
        if ($this->splits->removeElement($split)) {
            // set the owning side to null (unless already changed)
            if ($split->getPersonalBest() === $this) {
                $split->setPersonalBest(null);
            }
        }

        return $this;
    }

    public function getUser(): ?User
    {
        return $this->user;
    }

    public function setUser(?User $user): static
    {
        $this->user = $user;

        return $this;
    }

    public function getDate(): ?\DateTime
    {
        return $this->date;
    }

    public function setDate(\DateTime $date): static
    {
        $this->date = $date;

        return $this;
    }

    public function getKart(): ?Kart
    {
        return $this->kart;
    }

    public function setKart(?Kart $kart): static
    {
        $this->kart = $kart;

        return $this;
    }

    public function getCharacter(): ?Character
    {
        return $this->charac;
    }

    public function setCharacter(?Character $charac): static
    {
        $this->charac = $charac;

        return $this;
    }

    public function setStatut(PBStatut $pbStatut): static
    {
        $this->statut = $pbStatut;
        return $this;
    }

    public function getStatut(): PBStatut
    {
        return $this->statut;
    }
}
