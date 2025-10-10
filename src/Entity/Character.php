<?php

namespace App\Entity;

use App\Repository\CharacterRepository;
use Doctrine\Common\Collections\ArrayCollection;
use Doctrine\Common\Collections\Collection;
use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity(repositoryClass: CharacterRepository::class)]
#[ORM\Table(name: '`character`')]
class Character
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    #[ORM\Column(length: 255)]
    private ?string $name = null;

    #[ORM\Column(length: 255)]
    private ?string $spritePath = null;

    /**
     * @var Collection<int, PersonalBest>
     */
    #[ORM\OneToMany(targetEntity: PersonalBest::class, mappedBy: 'charac')]
    private Collection $personalBests;

    /**
     * @var Collection<int, User>
     */
    #[ORM\OneToMany(targetEntity: User::class, mappedBy: 'preferredCharacter')]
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

    public function getName(): ?string
    {
        return $this->name;
    }

    public function setName(string $name): static
    {
        $this->name = $name;

        return $this;
    }

    public function getSpritePath(): ?string
    {
        return $this->spritePath;
    }

    public function setSpritePath(string $spritePath): static
    {
        $this->spritePath = $spritePath;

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
            $personalBest->setCharac($this);
        }

        return $this;
    }

    public function removePersonalBest(PersonalBest $personalBest): static
    {
        if ($this->personalBests->removeElement($personalBest)) {
            // set the owning side to null (unless already changed)
            if ($personalBest->getCharac() === $this) {
                $personalBest->setCharac(null);
            }
        }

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
            $user->setPreferredCharacter($this);
        }

        return $this;
    }

    public function removeUser(User $user): static
    {
        if ($this->users->removeElement($user)) {
            // set the owning side to null (unless already changed)
            if ($user->getPreferredCharacter() === $this) {
                $user->setPreferredCharacter(null);
            }
        }

        return $this;
    }
}
