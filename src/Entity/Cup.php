<?php

namespace App\Entity;

use App\Repository\CupRepository;
use Doctrine\Common\Collections\ArrayCollection;
use Doctrine\Common\Collections\Collection;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Serializer\Annotation\Groups;

#[ORM\Entity(repositoryClass: CupRepository::class)]
class Cup
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    #[Groups(['track:read'])]
    private ?int $id = null;

    #[ORM\Column(length: 255)]
    #[Groups(['track:read'])]
    private ?string $cupName = null;

    #[ORM\Column(length: 255, nullable: true)]
    #[Groups(['track:read'])]
    private ?string $cupSprite = null;

    /**
     * @var Collection<int, Track>
     */
    #[ORM\OneToMany(targetEntity: Track::class, mappedBy: 'idCup')]
    private Collection $tracks;

    public function __construct()
    {
        $this->tracks = new ArrayCollection();
    }

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getCupName(): ?string
    {
        return $this->cupName;
    }

    public function setCupName(string $cupName): static
    {
        $this->cupName = $cupName;

        return $this;
    }

    public function getCupSprite(): ?string
    {
        return $this->cupSprite;
    }

    public function setCupSprite(?string $cupSprite): static
    {
        $this->cupSprite = $cupSprite;

        return $this;
    }

    /**
     * @return Collection<int, Track>
     */
    public function getTracks(): Collection
    {
        return $this->tracks;
    }

    public function addTrack(Track $track): static
    {
        if (!$this->tracks->contains($track)) {
            $this->tracks->add($track);
            $track->setIdCup($this);
        }

        return $this;
    }

    public function removeTrack(Track $track): static
    {
        if ($this->tracks->removeElement($track)) {
            // set the owning side to null (unless already changed)
            if ($track->getCup() === $this) {
                $track->setIdCup(null);
            }
        }

        return $this;
    }
}
