<?php

namespace App\Repository;

use App\Entity\PersonalBest;
use App\Entity\Track;
use App\Entity\User;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;

/**
 * @extends ServiceEntityRepository<PersonalBest>
 */
class PersonalBestRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, PersonalBest::class);
    }

    public function getAllPersonalBestsByUser(User $user): array
    {
        $qb = $this->createQueryBuilder('pb')
            ->leftJoin('pb.splits', 's')        
            ->addSelect('s')                       // On charge les splits
            ->where('pb.user = :user')
            ->setParameter('user', $user)
            ->orderBy('pb.time', 'ASC')
            ->addOrderBy('s.id', 'ASC'); 

        return $qb->getQuery()
            ->getResult();
    }

    
    public function getAmountOfPB(User $user): int
    {
        $qb = $this->createQueryBuilder('pb')
            ->select('COUNT(pb.id) as amount')
            ->where('pb.user = :user')
            ->setParameter('user', $user);

        return $qb->getQuery()
            ->getSingleScalarResult();
    }

    public function getAllPersonalBestForTrack($track): array
    {
        $entityManager = $this->getEntityManager();

        $sub = $entityManager->createQuery(
            'SELECT MIN(pb2.time)
            FROM App\Entity\PersonalBest pb2
            WHERE pb2.track = :track AND pb2.user = pb.user'
        );

        $qb = $entityManager->createQuery(
            'SELECT pb, s, u
            FROM App\Entity\PersonalBest pb
            LEFT JOIN pb.splits s
            LEFT JOIN pb.user u
            WHERE pb.track = :track
            AND pb.time = (' . $sub->getDQL() . ')
            ORDER BY pb.time ASC'
        )->setParameter('track', $track);

        //dd($qb->getSQL());
        dd($qb->getResult());
        return $qb->getResult();
    }

    public function getBestPBForTrackAndUser($track, User $user): ?PersonalBest
    {
        $qb = $this->createQueryBuilder('pb')
            ->where('pb.track = :track')
            ->andWhere('pb.user = :user')
            ->setParameter('track', $track)
            ->setParameter('user', $user)
            ->orderBy('pb.time', 'ASC')
            ->setMaxResults(1);

        return $qb->getQuery()
            ->getOneOrNullResult();
    }
    
    public function getAllPersonalBestsWithRankForUser(User $user, string $sortBy, bool $flagOldPb, int $offset, int $limit, string $trackFilter, string $statutSort): array
{
    $conn    = $this->getEntityManager()->getConnection();
    $orderBy = $this->getOrderByWithSortBy($sortBy);

    $rankSelect = $flagOldPb
        ? "CASE
                WHEN pb.time = (
                    SELECT MIN(pb2.time)
                    FROM personal_best pb2
                    WHERE pb2.user_id = pb.user_id
                      AND pb2.track_id = pb.track_id
                      AND pb2.statut = :statutRank
                )
                THEN r.`rank`
                ELSE NULL
           END"
        : "r.`rank`";

    $sql = "
        SELECT
            pb.id AS pb_id,
            pb.time,
            pb.date,
            pb.track_id,
            t.track_name,
            k.sprite_path AS kart_sprite,
            c.sprite_path AS character_sprite,
            $rankSelect AS `rank`,
            k.name AS kart_name,
            c.name AS character_name,
            pb.statut AS statut
        FROM personal_best pb
        LEFT JOIN (
            SELECT
                id,
                RANK() OVER (PARTITION BY track_id ORDER BY time ASC) AS `rank`
            FROM personal_best
            WHERE statut = 'approved'
        ) r ON pb.id = r.id
        INNER JOIN track t ON t.id = pb.track_id
        INNER JOIN `character` c ON c.id = pb.charac_id
        INNER JOIN kart k ON k.id = pb.kart_id
        WHERE pb.user_id = :userId
          AND pb.statut = :validateStatut";

    if ($trackFilter !== "") {
        $sql .= " AND pb.track_id = :trackId ";
    }

    if (!$flagOldPb) {
        $sql .= " AND pb.time = (
                    SELECT MIN(pb2.time)
                    FROM personal_best pb2
                    WHERE pb2.user_id = pb.user_id
                      AND pb2.track_id = pb.track_id
                      AND pb2.statut = :statutMin
                )";
    }

    $sql .= " ORDER BY " . $orderBy . " ASC LIMIT " . $limit . " OFFSET " . $offset;

    $stmt = $conn->prepare($sql);
    $stmt->bindValue('userId', $user->getId());
    $stmt->bindValue('validateStatut', $statutSort);

    if ($flagOldPb) {
        $stmt->bindValue('statutRank', $statutSort);
    } else {
        $stmt->bindValue('statutMin', $statutSort);
    }

    if ($trackFilter !== "") {
        $stmt->bindValue('trackId', $trackFilter);
    }

    return $stmt->executeQuery()->fetchAllAssociative();
} 
    
    public function getAllPersonalBests(string $sortBy, int $offset, int $limit, string $trackFilter, bool $flagPBValider, string $usernameFilter = ""): array
    {
        $conn           = $this->getEntityManager()->getConnection();
        $orderBy        = $this->getOrderByWithSortBy($sortBy);

        // dd($trackFilter);

        // $rankSelect = $flagOldPb
        //     ? "CASE 
        //             WHEN pb.time = (
        //                 SELECT MIN(pb2.time)
        //                 FROM personal_best pb2
        //                 WHERE pb2.user_id = pb.user_id
        //                 AND pb2.track_id = pb.track_id
        //             )
        //             THEN r.`rank`
        //             ELSE NULL
        //     END"
        //     : "r.`rank`";

        $sql = "
            SELECT
                pb.id AS pb_id,
                pb.time,
                pb.date,
                pb.track_id,
                t.track_name,
                k.sprite_path AS kart_sprite,
                c.sprite_path AS character_sprite,
                r.rank AS `rank`,
                k.name AS kart_name,
                c.name AS character_name,
                pb.statut AS statut,
                u.username AS username
            FROM personal_best pb
            INNER JOIN (
                SELECT
                    id,
                    track_id,
                    RANK() OVER (PARTITION BY track_id ORDER BY time ASC) AS `rank`
                FROM personal_best
            ) r ON pb.id = r.id
            INNER JOIN track t ON t.id = pb.track_id
            INNER JOIN user u ON u.id = pb.user_id
            INNER JOIN `character` c ON c.id = pb.charac_id
            INNER JOIN kart k ON k.id = pb.kart_id";
            if($trackFilter !== "")
            {
                $sql .= " AND pb.track_id = :trackId ";
            }
            if($usernameFilter !== "")
            {
                $sql .= " AND u.username = :usernameFilter";
            }
            if($flagPBValider)
            {
                $sql .= " AND pb.statut = :statut";
            }

        // if (!$flagOldPb) {
        //     $sql .= " AND pb.time = (
        //                 SELECT MIN(pb2.time)
        //                 FROM personal_best pb2
        //                 WHERE pb2.user_id = pb.user_id
        //                 AND pb2.track_id = pb.track_id
        //             )";
        // }

        $sql .= " ORDER BY " . $orderBy . " ASC LIMIT " . $limit . " OFFSET " . $offset;

        $stmt = $conn->prepare($sql);
        // $stmt->bindValue('userId', $user->getId());
        // $stmt->bindValue('validateStatut', "approved");
        
        if($trackFilter !== "")
        {
            $stmt->bindValue('trackId', $trackFilter);
        }

        if($usernameFilter !== "")
        {
            $stmt->bindValue('usernameFilter', $usernameFilter);
        }

        if($flagPBValider)
        {
            $stmt->bindValue('statut', "pending");
        }

        $results = $stmt->executeQuery()->fetchAllAssociative();

        return $results;
    }

    public function countByUser(User $user, string $trackFilter, bool $flagOldPb, string $statutSort): int
    {
        $conn = $this->getEntityManager()->getConnection();

        $sql = "
            SELECT COUNT(*) AS total
            FROM personal_best pb
            WHERE pb.user_id = :userId
            AND pb.statut = :validateStatut
        ";

        if (!$flagOldPb) {
            $sql .= " AND pb.time = (
                SELECT MIN(pb2.time)
                FROM personal_best pb2
                WHERE pb2.user_id = pb.user_id
                AND pb2.track_id = pb.track_id
            )";
        }

        // dd($trackFilter);

        if($trackFilter !== "")
        {
            $sql .= " AND pb.track_id = :trackId ";
        }

        $stmt = $conn->prepare($sql);
        $stmt->bindValue('userId', $user->getId());
        
        if($trackFilter !== "")
        {
            $stmt->bindValue('trackId', $trackFilter);
        }

        if($statutSort !== "")
            $stmt->bindValue('validateStatut', $statutSort);

        $result = $stmt->executeQuery()->fetchAssociative();

        return (int) $result['total'];
    }    
    
    
    public function adminCountPB(string $trackFilter, string $usernameFilter, bool $flagPBValider): int
    {
        $conn = $this->getEntityManager()->getConnection();

        $sql = "
            SELECT COUNT(*) AS total
            FROM personal_best pb
            INNER JOIN user u ON u.id = pb.user_id
        ";

        // if (!$flagOldPb) {
        //     $sql .= " WHERE pb.time = (
        //         SELECT MIN(pb2.time)
        //         FROM personal_best pb2
        //         WHERE pb2.user_id = pb.user_id
        //         AND pb2.track_id = pb.track_id
        //     )";
        // }

        // dd($trackFilter);

        if($trackFilter !== "")
        {
            $sql .= " AND pb.track_id = :trackId ";
        }

        if($usernameFilter !== "")
        {
            $sql .= "AND u.username = :usernameFilter";
        }

        if($flagPBValider)
        {
            $sql .= " AND pb.statut = :statut";
        }

        $stmt = $conn->prepare($sql);
        // $stmt->bindValue('userId', $user->getId());
        
        if($trackFilter !== "")
        {
            $stmt->bindValue('trackId', $trackFilter);
        }

        if($usernameFilter !== "")
        {
            $stmt->bindValue('usernameFilter', $usernameFilter);
        }

        if($flagPBValider)
        {
            $stmt->bindValue('statut', 'pending');
        }

        $result = $stmt->executeQuery()->fetchAssociative();

        return (int) $result['total'];
    }

    public function getAllTracksWithPagination(Track $track, int $limit, int $offset, string $sortBy, string $usernameFilter, string $statutSort, $flagOldPb = false)
    {
        $orderBy = $this->getOrderByWithSortBy($sortBy);

        $query = $this->createQueryBuilder('pb')
                    ->where('pb.track = :track')
                    ->andWhere('pb.statut = :statut');

                    if($usernameFilter !== null && $usernameFilter !== "")
                    {
                        $query->andWhere('u.username = :username')
                            ->setParameter('username', $usernameFilter);
                    }

                    if(!$flagOldPb)
                    {
                        $query->andWhere('pb.time = (
                            SELECT MIN(pb2.time)
                            FROM App\Entity\PersonalBest pb2
                            WHERE pb2.user = pb.user AND pb2.track = :track AND pb2.statut = :statut
                        )');
                    }
                    $query->leftJoin('pb.user', 'u')
                        ->setFirstResult( $offset)
                        ->orderBy('pb.time', 'ASC')
                        ->setParameter('track', $track)
                        ->setMaxResults($limit)
                        ->orderBy($orderBy, 'ASC');
                    
        $query->setParameter('statut', $statutSort);
        // dd($query->getQuery()->getSQL());

        return $query->getQuery()->getResult();

    }

    public function countByTrack(Track $track, string $usernameFilter, bool $flagOldPb = false): int 
    {
        $query = $this->createQueryBuilder('pb')
                    ->select('COUNT(pb.id)')
                    ->where('pb.track = :track')
                    ->leftJoin('pb.user', 'u');

                    if($usernameFilter !== null && $usernameFilter !== "")
                    {
                        $query->andWhere('u.username = :username')
                            ->setParameter('username', $usernameFilter);
                    }

                    if(!$flagOldPb)
                    {
                        $query->andWhere('pb.time = (
                            SELECT MIN(pb2.time)
                            FROM App\Entity\PersonalBest pb2
                            WHERE pb2.user = pb.user AND pb2.track = :track
                        )');
                    }
                    $query->setParameter('track', $track);

        return $query->getQuery()->getSingleScalarResult();
    }

    public function compareTimesWith(User $userA, User $userB)
    {
        $conn = $this->getEntityManager()->getConnection();

        $sql = '
            SELECT
                pb.track_id AS pbId,
                track.track_name AS trackName,
                track.track_sprite AS trackSprite,
                MIN(CASE WHEN pb.user_id = :user1 THEN pb.time END) AS bestTimeUser1,
                MIN(CASE WHEN pb.user_id = :user2 THEN pb.time END) AS bestTimeUser2
            FROM personal_best pb
            LEFT JOIN track ON track.id = pb.track_id
            WHERE pb.user_id IN (:user1, :user2)
            GROUP BY pb.track_id
            HAVING bestTimeUser1 IS NOT NULL AND bestTimeUser2 IS NOT NULL
        ';

        $stmt = $conn->executeQuery($sql, [
            'user1' => $userA->getId(),
            'user2' => $userB->getId(),
        ]);

        return $stmt->fetchAllAssociative();
    }

    private function getOrderByWithSortBy($sortBy)
    {
        $orderBy = "";

        switch($sortBy) {
            case 'time':
                $orderBy = 'pb.time';
                break;
            case 'rank':
                $orderBy = 'r.rank';
                break;
            case 'nom':
                $orderBy = 't.track_name';
                break;            
            case 'utilisateur':
                $orderBy = 'u.username';
                break;
            default:
                $orderBy = 'pb.time';
                break;
        }

        return $orderBy;
    }
}
