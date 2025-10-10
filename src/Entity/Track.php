<?php

namespace App\Entity;

use App\Repository\TrackRepository;
use Doctrine\Common\Collections\ArrayCollection;
use Doctrine\Common\Collections\Collection;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Serializer\Annotation\Groups;

#[ORM\Entity(repositoryClass: TrackRepository::class)]
class Track
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    #[Groups(['track:read'])]
    private ?int $id = null;

    #[Groups(['track:read'])]
    #[ORM\Column(length: 255)]
    private ?string $track_name = null;

    #[Groups(['track:read'])]
    #[ORM\Column(length: 255, nullable: true)]
    private ?string $track_sprite = null;

    #[Groups(['track:read'])]
    #[ORM\Column(nullable: true)]
    private ?int $worldRecord = null;

    #[Groups(['track:read'])]
    #[ORM\ManyToOne(inversedBy: 'tracks')]
    private ?Cup $cup = null;

    #[ORM\Column]
    #[Groups(['track:read'])]
    private ?int $laps = null;

    /**
     * @var Collection<int, PersonalBest>
     */
    #[ORM\OneToMany(targetEntity: PersonalBest::class, mappedBy: 'track')]
    private Collection $personalBests;

    /**
     * @var Collection<int, User>
     */
    #[ORM\OneToMany(targetEntity: User::class, mappedBy: 'preferredMap')]
    private Collection $users;


    public function __construct()
    {
        $this->personalBests = new ArrayCollection();
        $this->users = new ArrayCollection();
    }

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getTrackName(): ?string
    {
        return $this->track_name;
    }

    public function setTrackName(string $track_name): static
    {
        $this->track_name = $track_name;

        return $this;
    }

    public function getTrackSprite(): ?string
    {
        return $this->track_sprite;
    }

    public function setTrackSprite(?string $track_sprite): static
    {
        $this->track_sprite = $track_sprite;

        return $this;
    }

    public function getWorldRecord(): ?int
    {
        return $this->worldRecord;
    }

    public function setWorldRecord(?int $worldRecord): static
    {
        $this->worldRecord = $worldRecord;

        return $this;
    }

    public function getCup(): ?Cup
    {
        return $this->cup;
    }

    public function setIdCup(?Cup $cup): static
    {
        $this->cup = $cup;

        return $this;
    }

    /**
     * @return Collection<int, PersonalBest>
     */
    public function getPersonalBests(): Collection
    {
        return $this->personalBests;
    }

    public function addPersonalBest(PersonalBest $personalBest): static
    {
        if (!$this->personalBests->contains($personalBest)) {
            $this->personalBests->add($personalBest);
            $personalBest->setTrack($this);
        }

        return $this;
    }

    public function removePersonalBest(PersonalBest $personalBest): static
    {
        if ($this->personalBests->removeElement($personalBest)) {
            // set the owning side to null (unless already changed)
            if ($personalBest->getTrack() === $this) {
                $personalBest->setTrack(null);
            }
        }

        return $this;
    }

    public function getLaps(): ?int
    {
        return $this->laps;
    }

    public function setLaps(int $laps): static
    {
        $this->laps = $laps;

        return $this;
    }

    /**
     * @return Collection<int, User>
     */
    public function getUsers(): Collection
    {
        return $this->users;
    }

    public function addUser(User $user): static
    {
        if (!$this->users->contains($user)) {
            $this->users->add($user);
            $user->setPreferredMap($this);
        }

        return $this;
    }

    public function removeUser(User $user): static
    {
        if ($this->users->removeElement($user)) {
            // set the owning side to null (unless already changed)
            if ($user->getPreferredMap() === $this) {
                $user->setPreferredMap(null);
            }
        }

        return $this;
    }
}
