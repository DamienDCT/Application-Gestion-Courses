<?php

namespace App\Repository;

use App\Entity\User;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Common\Collections\ArrayCollection;
use Doctrine\Persistence\ManagerRegistry;
use Symfony\Component\Security\Core\Exception\UnsupportedUserException;
use Symfony\Component\Security\Core\User\PasswordAuthenticatedUserInterface;
use Symfony\Component\Security\Core\User\PasswordUpgraderInterface;

/**
 * @extends ServiceEntityRepository<User>
 */
class UserRepository extends ServiceEntityRepository implements PasswordUpgraderInterface
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, User::class);
    }

    /**
     * Used to upgrade (rehash) the user's password automatically over time.
     */
    public function upgradePassword(PasswordAuthenticatedUserInterface $user, string $newHashedPassword): void
    {
        if (!$user instanceof User) {
            throw new UnsupportedUserException(sprintf('Instances of "%s" are not supported.', $user::class));
        }

        $user->setPassword($newHashedPassword);
        $this->getEntityManager()->persist($user);
        $this->getEntityManager()->flush();
    }

    public function getMatchingUsers(string $matchedValue): mixed
    {
        $query = $this->createQueryBuilder('u')
                ->select('u.username AS username, u.id as userId')
                ->where('u.username LIKE :matchValue')
                ->setParameter('matchValue', '%' . $matchedValue . '%')
                ->setMaxResults(10);

        return $query->getQuery()->getResult();
    }

    public function getExistingUser(string $username, string $email)
    {
        $query = $this->createQueryBuilder('u')
                ->select('u.username as username, u.email as email')
                ->where('u.username = :matchUsername')
                ->orWhere('u.email = :matchEmail')
                ->setParameter('matchUsername', $username)
                ->setParameter('matchEmail', $email);

        return $query->getQuery()->getOneOrNullResult();
    }

    public function getUsersWithPagination($offset, $limit)
    {
        $query = $this->createQueryBuilder('u')
            ->select('u.username as username, u.id as id, u.email as email, c.id as characterId, c.name as characterName, c.spritePath as characterSprite, k.id as kartId, k.name as kartName, k.spritePath as kartSprite, t.id as trackId, t.track_name as trackName')
            ->leftJoin('u.preferredCharacter', 'c')
            ->leftJoin('u.preferredKart', 'k')
            ->leftJoin('u.preferredMap', 't')
            ->setFirstResult($offset)
            ->setMaxResults($limit);

        return $query->getQuery()->getResult();
    }

    public function countUsers()
    {
        $query = $this->createQueryBuilder('u')
            ->select('COUNT(DISTINCT(u.id))');

        return $query->getQuery()->getSingleScalarResult();
    }

    public function getExistingUserByUsername(string $username)
    {
        $query = $this->createQueryBuilder('u')
            ->select('u.username as username')
            ->where('u.username = :matchUsername')
            ->setParameter('matchUsername', $username);

        return $query->getQuery()->getOneOrNullResult();
    }
    public function getExistingUserByEmail(string $email)
    {
        $query = $this->createQueryBuilder('u')
            ->select('u.email as email')
            ->where('u.email = :matchEmail')
            ->setParameter('matchEmail', $email);

        return $query->getQuery()->getOneOrNullResult();
    }

    
  
}
