<?php

namespace App\Service;

use App\Entity\Track;
use App\Entity\User;
use App\Repository\PersonalBestRepository;

class PersonalBestService
{
    private PersonalBestRepository $pbRepo;

    public function __construct(PersonalBestRepository $pbRepo)
    {
        $this->pbRepo = $pbRepo;
    }

    /**
     * Récupère les données du dashboard pour un utilisateur donné.
     */
    public function getPBForUser(User $user, string $sortBy, bool $flagOldPb, int $offset, int $limit, string $trackFilter, string $statutSort): array
    {
    //    dd($sortBy);
        $rawPBs = $this->pbRepo->getAllPersonalBestsWithRankForUser($user, $sortBy, $flagOldPb, $offset, $limit, $trackFilter, $statutSort);
        $result = [];

        // dump(count($rawPBs));
        // dd($rawPBs);

        foreach ($rawPBs as $row) {
            $pb = $this->pbRepo->find($row['pb_id']); 

            $splits = $pb->getSplits()
                ->map(fn($split) => [
                    'id' => $split->getId(),
                    'time' => $split->getTime(),
                ])
                ->toArray();

            $result[] = [
                'id' => $row['pb_id'],
                'track' => [
                    'id' => $row['track_id'],
                    'name' => $row['track_name'],
                ],
                'time' => (int) $row['time'],
                'rank' => $row['rank'] === null ? null : (int)$row['rank'],
                'character' => $row['character_sprite'],
                'characterName' => $row['character_name'],
                'kart' => $row['kart_sprite'],
                'kartName' => $row['kart_name'],
                'date' => (new \DateTime($row['date']))->format('d-m-Y'),
                'splits' => $splits,
                'statut' => $row['statut']
            ];

        }

        return [
            'user' => [
                'id' => $user->getId(),
                'username' => $user->getUsername(),
            ],
            'personalBests' => $result,
        ];
    }    
    
    /**
     * Récupère les données du dashboard pour un utilisateur donné.
     */
    public function adminGetPB(string $sortBy, int $offset, int $limit, string $trackFilter, string $usernameFilter, bool $flagPBValider): array
    {
    //    dd($sortBy);
        $rawPBs = $this->pbRepo->getAllPersonalBests($sortBy, $offset, $limit, $trackFilter, $flagPBValider, $usernameFilter);
        $result = [];
        // dd($rawPBs);

        foreach ($rawPBs as $row) {
            // Tu peux aller chercher les splits par PB ID ici si tu veux les inclure
            $pb = $this->pbRepo->find($row['pb_id']); 

            $splits = $pb->getSplits()
                ->map(fn($split) => [
                    'id' => $split->getId(),
                    'time' => $split->getTime(),
                ])
                ->toArray();

            $result[] = [
                'id' => $row['pb_id'],
                'track' => [
                    'id' => $row['track_id'],
                    'name' => $row['track_name'],
                ],
                'time' => (int) $row['time'],
                'rank' => $row['rank'] === null ? null : (int)$row['rank'],
                'character' => $row['character_sprite'],
                'characterName' => $row['character_name'],
                'kart' => $row['kart_sprite'],
                'kartName' => $row['kart_name'],
                'date' => (new \DateTime($row['date']))->format('d-m-Y'),
                'splits' => $splits,
                'statut' => $row['statut'],
                'username' => $row['username']
            ];

        }

        return [
            'personalBests' => $result,
        ];
    }

    public function getDailyBestTimesByTrackAndWeek(Track $track): array
    {
        $pbs = $track->getPersonalBests();
        $dailyGrouped = [];

        foreach ($pbs as $pb) {
            $week = $pb->getDate()->format('o-W');
            $day = $pb->getDate()->format('Y-m-d');

            // Initialise le tableau pour ce jour
            if (!isset($dailyGrouped[$week][$day])) {
                $dailyGrouped[$week][$day] = [
                    'times' => [],
                    'bestPb' => $pb, // pour commencer, le premier pb est le meilleur
                ];
            }

            $dailyGrouped[$week][$day]['times'][] = $pb->getTime();

            // Met à jour le meilleur PB si le temps est meilleur
            if ($pb->getTime() < $dailyGrouped[$week][$day]['bestPb']->getTime()) {
                $dailyGrouped[$week][$day]['bestPb'] = $pb;
            }
        }

        $result = [];

        foreach ($dailyGrouped as $weekKey => $days) {
            foreach ($days as $date => $info) {
                $times = $info['times'];
                $bestPb = $info['bestPb'];

                $result[$weekKey][] = [
                    'date' => $date,
                    'averageTime' => round(array_sum($times) / count($times)),
                    'bestTime' => $bestPb->getTime(),
                    'bestUser' => $bestPb->getUser()->getUsername(),
                    'count' => count($times),
                ];
            }
        }

        return $result;
    }

    /**
     * Récupère les meilleurs temps hebdomadaires pour une piste donnée.
     */
    public function getWeeklyBestTimesByTrack(Track $track): array
    {
        $pbs = $track->getPersonalBests();
        $weeklyGrouped = [];

        foreach ($pbs as $pb) {
            $week = $pb->getDate()->format('o-W');
            if (!isset($weeklyGrouped[$week])) {
                $weeklyGrouped[$week] = [];
            }

            // On garde le meilleur PB pour chaque utilisateur dans la semaine
            if (!isset($weeklyGrouped[$week][$pb->getUser()->getId()]) || 
                $pb->getTime() < $weeklyGrouped[$week][$pb->getUser()->getId()]->getTime()) {
                $weeklyGrouped[$week][$pb->getUser()->getId()] = $pb;
            }
        }

        // On transforme le tableau pour le rendre plus lisible
        $result = [];
        foreach ($weeklyGrouped as $week => $pbs) {
            foreach ($pbs as $pb) {
                $result[] = [
                    'id' => $pb->getId(),
                    'user' => [
                        'id' => $pb->getUser()->getId(),
                        'username' => $pb->getUser()->getUsername(),
                    ],
                    'track' => [
                        'id' => $pb->getTrack()->getId(),
                        'name' => $pb->getTrack()->getTrackName(),
                    ],
                    'time' => $pb->getTime(),
                    'date' => $pb->getDate()->format('d-m-Y'),
                ];
            }
        }

        return $result;
    }
}