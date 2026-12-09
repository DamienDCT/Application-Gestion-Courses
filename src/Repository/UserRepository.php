<?php

namespace App\Repository;

use App\Entity\PersonalBest;
use App\Entity\Track;
use App\Entity\User;
use App\Enum\PBStatut;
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
                ->setParameter('matchValue', '%' . addcslashes($matchedValue, '%_\\') . '%')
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

     public function getUserStatistics(User $user): array
    {
        $em = $this->getEntityManager();
        $approved = PBStatut::APPROVED->value;

        // 1 + 3. PB approuvés et taux d'approbation (une seule requête)
        $counts = $em->createQueryBuilder()
            ->select(
                'COUNT(pb.id) AS totalPb',
                'SUM(CASE WHEN pb.statut = :approved THEN 1 ELSE 0 END) AS approvedPb'
            )
            ->from(PersonalBest::class, 'pb')
            ->where('pb.user = :user')
            ->setParameter('user', $user)
            ->setParameter('approved', $approved)
            ->getQuery()
            ->getSingleResult();

        $totalPb    = (int) $counts['totalPb'];
        $approvedPb = (int) $counts['approvedPb'];

        // 2. Track où l'utilisateur a son meilleur temps (approuvé)
        $bestTrack = $em->createQueryBuilder()
            ->select('t.id AS trackId, t.track_name AS trackName, pb.id AS pbId, pb.time AS time')
            ->from(PersonalBest::class, 'pb')
            ->innerJoin('pb.track', 't')
            ->where('pb.user = :user')
            ->andWhere('pb.statut = :approved')
            ->setParameter('user', $user)
            ->setParameter('approved', $approved)
            ->orderBy('pb.time', 'ASC')
            ->setMaxResults(1)
            ->getQuery()
            ->getOneOrNullResult();

        // 4. Couverture : pistes avec un PB approuvé / total des pistes
        $coveredTracks = (int) $em->createQueryBuilder()
            ->select('COUNT(DISTINCT t.id)')
            ->from(PersonalBest::class, 'pb')
            ->innerJoin('pb.track', 't')
            ->where('pb.user = :user')
            ->andWhere('pb.statut = :approved')
            ->setParameter('user', $user)
            ->setParameter('approved', $approved)
            ->getQuery()
            ->getSingleScalarResult();

        $totalTracks = $em->getRepository(Track::class)->count([]);

        return [
            'totalPbCount'   => $totalPb, // tous les temps enregistrés (validés, en attente, refusés)
            'approvedRate'  => $totalPb > 0 ? round($approvedPb / $totalPb * 100, 1) : 0.0, // en %
            'bestTrack'       => $bestTrack, // null si aucun PB approuvé
            'coverage'        => [
                'covered' => $coveredTracks,
                'total'   => $totalTracks,
                'percent' => $totalTracks > 0 ? round($coveredTracks / $totalTracks * 100, 1) : 0.0,
            ],
            // 9. Podiums
            'rankings' => [
                'first' => $this->countTracksInTop($user, 1),
                'top3'  => $this->countTracksInTop($user, 3),
                'top10' => $this->countTracksInTop($user, 10),
            ],
        ];
    }

    /**
     * Nombre de pistes où l'utilisateur est dans le top N (PB approuvés uniquement).
     * Rang = 1 + nombre d'autres joueurs ayant un temps approuvé strictement meilleur.
     * Les égalités partagent le même rang.
     */
    private function countTracksInTop(User $user, int $top): int
    {
        $em = $this->getEntityManager();

        $betterPlayers = $em->createQueryBuilder()
            ->select('COUNT(DISTINCT IDENTITY(pb2.user))')
            ->from(PersonalBest::class, 'pb2')
            ->where('pb2.track = pb.track')
            ->andWhere('pb2.statut = :approved')
            ->andWhere('pb2.user != :user')
            ->andWhere('pb2.time < pb.time')
            ->getDQL();

        return (int) $em->createQueryBuilder()
            ->select('COUNT(DISTINCT IDENTITY(pb.track))')
            ->from(PersonalBest::class, 'pb')
            ->where('pb.user = :user')
            ->andWhere('pb.statut = :approved')
            ->andWhere("($betterPlayers) < :top")
            ->setParameter('user', $user)
            ->setParameter('approved', PBStatut::APPROVED->value)
            ->setParameter('top', $top)
            ->getQuery()
            ->getSingleScalarResult();
    }
  
}
