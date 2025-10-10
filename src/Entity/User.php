<?php

namespace App\Entity;

use App\Repository\UserRepository;
use Doctrine\Common\Collections\ArrayCollection;
use Doctrine\Common\Collections\Collection;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Security\Core\User\PasswordAuthenticatedUserInterface;
use Symfony\Component\Security\Core\User\UserInterface;

#[ORM\Entity(repositoryClass: UserRepository::class)]
#[ORM\UniqueConstraint(name: 'UNIQ_IDENTIFIER_USERNAME', fields: ['username'])]
class User implements UserInterface, PasswordAuthenticatedUserInterface
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    #[ORM\Column(length: 180)]
    private ?string $username = null;

    /**
     * @var list<string> The user roles
     */
    #[ORM\Column]
    private array $roles = [];

    /**
     * @var string The hashed password
     */
    #[ORM\Column]
    private ?string $password = null;

    #[ORM\Column(length: 255)]
    private ?string $email = null;

    #[ORM\Column(type: 'boolean')]
    private bool $isVerified = false;

    /**
     * @var Collection<int, PersonalBest>
     */
    #[ORM\OneToMany(targetEntity: PersonalBest::class, mappedBy: 'user')]
    private Collection $personalBests;

    #[ORM\ManyToOne(inversedBy: 'users')]
    private ?Kart $preferredKart = null;

    #[ORM\ManyToOne(inversedBy: 'users')]
    private ?Character $preferredCharacter = null;

    #[ORM\ManyToOne(inversedBy: 'users')]
    private ?Track $preferredMap = null;

    public function __construct()
    {
        $this->personalBests = new ArrayCollection();
    }

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getUsername(): ?string
    {
        return $this->username;
    }

    public function setUsername(string $username): static
    {
        $this->username = $username;

        return $this;
    }

    /**
     * A visual identifier that represents this user.
     *
     * @see UserInterface
     */
    public function getUserIdentifier(): string
    {
        return (string) $this->username;
    }

    /**
     * @see UserInterface
     */
    public function getRoles(): array
    {
        $roles = $this->roles;
        // guarantee every user at least has ROLE_USER
        $roles[] = 'ROLE_USER';

        return array_unique($roles);
    }

    /**
     * @param list<string> $roles
     */
    public function setRoles(array $roles): static
    {
        $this->roles = $roles;

        return $this;
    }

    /**
     * @see PasswordAuthenticatedUserInterface
     */
    public function getPassword(): ?string
    {
        return $this->password;
    }

    public function setPassword(string $password): static
    {
        $this->password = $password;

        return $this;
    }

    /**
     * @see UserInterface
     */
    public function eraseCredentials(): void
    {
        // If you store any temporary, sensitive data on the user, clear it here
        // $this->plainPassword = null;
    }

    public function getEmail(): ?string
    {
        return $this->email;
    }

    public function setEmail(string $email): static
    {
        $this->email = $email;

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
            $personalBest->setUser($this);
        }

        return $this;
    }

    public function removePersonalBest(PersonalBest $personalBest): static
    {
        if ($this->personalBests->removeElement($personalBest)) {
            // set the owning side to null (unless already changed)
            if ($personalBest->getUser() === $this) {
                $personalBest->setUser(null);
            }
        }

        return $this;
    }

    public function isVerified(): bool
    {
        return $this->isVerified;
    }

    public function setIsVerified(bool $isVerified): self
    {
        $this->isVerified = $isVerified;
        return $this;
    }

    public function isAdministrator(): bool
    {
        foreach($this->roles as $role)
        {
            if($role === "ROLE_ADMIN")
            {
                return true;
            }
        }
        return false;
    }

    public function getPreferredKart(): ?Kart
    {
        return $this->preferredKart;
    }

    public function setPreferredKart(?Kart $preferredKart): static
    {
        $this->preferredKart = $preferredKart;

        return $this;
    }

    public function getPreferredCharacter(): ?Character
    {
        return $this->preferredCharacter;
    }

    public function setPreferredCharacter(?Character $preferredCharacter): static
    {
        $this->preferredCharacter = $preferredCharacter;

        return $this;
    }

    public function getPreferredMap(): ?Track
    {
        return $this->preferredMap;
    }

    public function setPreferredMap(?Track $preferredMap): static
    {
        $this->preferredMap = $preferredMap;

        return $this;
    }
}
