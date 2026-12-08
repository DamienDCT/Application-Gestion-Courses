<?php

namespace App\Controller;

use App\Entity\Track;
use App\Repository\PersonalBestRepository;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;
use App\Repository\TrackRepository;
use App\Service\PersonalBestService;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;

class TrackController extends AbstractController
{
    public function __construct(private EntityManagerInterface $em, private TrackRepository $trackRepository)
    {

    }

    #[Route('/api/tracks', name: 'track')]
    public function index(TrackRepository $trackRepository): JsonResponse
    {
        $tracks = $trackRepository->findAll();

        // dd($tracks);
        return $this->json(
            ['tracks' => $tracks],
            context: ['groups' => 'track:read']
        );
    }

    #[Route('/tracks', name: 'track_list')]
    public function listTracks(): Response
    {
        return $this->render('track/list.html.twig');
    }

    #[Route('/api/track/{id}/{getAllPersonalBests}', name: 'api_track_detail', requirements: ['id' => '\d+'])]
    public function apiTrackDetail(int $id, string $getAllPersonalBests, PersonalBestService $personalBestService): Response
    {
        $track = $this->em->getRepository(Track::class)->find($id);

        if(!$track)
        {
            dd("track not found");
        }

        $getAllPB = false;
        if($getAllPersonalBests === "true"){
            $getAllPB = true;
        }

        return $this->json(
            [
                'track' => $track,
                'personalBests' => $getAllPB ? $personalBestService->getDailyBestTimesByTrackAndWeek($track) : [],
            ],
            context: ['groups' => 'track:read']
        );
    }

    #[Route('/api/track/nb-laps/{id}', name: 'api_track_nb_laps', requirements: ['id' => '\d+'])]
    public function apiTrackNbLaps(int $id): JsonResponse
    {
        $track = $this->em->getRepository(Track::class)->find($id);

        if(!$track)
        {
            dd("track not found");
        }

        return $this->json(
            ['laps' => $track->getLaps()],
        );
    }

    //!*************************************************/
    //* Partie pour la gestion du dashboard des tracks*/
    //*************************************************/

    #[Route('/dashboard/track/{id}', name: 'dashboard_tracks')]
    public function dashboardTracks(int $id): Response
    {
        return $this->render('track/dashboard.html.twig', [
            'trackId' => $id
        ]);
    }

    #[Route('/api/track/personal-best/{trackId}', name: 'api_track_personal_best', requirements: ['id' => '\d+'])]
    public function apiGetPersonalBestsForTrack(int $trackId, PersonalBestRepository $personalBestRepository): JsonResponse
    {
        $track = $this->em->getRepository(Track::class)->find($trackId);
        if (!$track) {
            return new JsonResponse(['error' => 'Track not found'], Response::HTTP_NOT_FOUND);
        }

        $allPBs = $track->getPersonalBests(); 
        $bestPBs = [];

        foreach ($allPBs as $pb) {
            $userId = $pb->getUser()->getId();
            // S'il n'y a pas encore de PB pour cet user, ou si ce PB est meilleur
            if (!isset($bestPBs[$userId]) || $pb->getTime() < $bestPBs[$userId]->getTime()) {
                $bestPBs[$userId] = $pb; 
            }
        }

        $personalBestsArray = [];

        foreach (array_values($bestPBs) as $pb) {
            $personalBestsArray[] = [
                'id' => $pb->getId(),
                'time' => $pb->getTime(),
                'user' => [
                    'id' => $pb->getUser()->getId(),
                    'username' => $pb->getUser()->getUsername(),
                ],
                'track' => [
                    'id' => $pb->getTrack()->getId(),
                    'name' => $pb->getTrack()->getTrackName(),
                ],
                'date' => $pb->getDate()->format('d-m-Y'), // Format de la date
                // Ajoute d'autres champs si tu veux
            ];
        }

        return new JsonResponse([
            'personalBests' => $personalBestsArray,
        ]);
    }

    #[Route('/api/track/personal-best/get-all/{trackId}', name: 'api_track_get_all_personal_best', requirements: ['id' => '\d+'])]
    public function apiGetAllPersonalBestsForTrack(Request $request, int $trackId, PersonalBestRepository $personalBestRepository): JsonResponse
    {
        $track = $this->em->getRepository(Track::class)->find($trackId);
        if (!$track) {
            return new JsonResponse(['error' => 'Track not found'], Response::HTTP_NOT_FOUND);
        }

        $data           = json_decode($request->getContent(), true);

        $page           = $data['page'];
        $limit          = $data['limit'];
        $sortBy         = $data['sortBy'];
        $flagOldPb      = $data['flagOldPb'];
        $offset         = ($page - 1) * $limit;
        $usernameFilter = $data['usernameFilter'];
        $statutSort     = $data['statutSort'];

        // dump($page, $limit, $offset);die;

        $allPBs = $personalBestRepository->getAllTracksWithPagination($track, $limit, $offset, $sortBy, $usernameFilter, $statutSort, $flagOldPb);

        $personalBestsArray = [];
        foreach ($allPBs as $pb) {
            $splits = [];
            foreach($pb->getSplits() as $split)
            {
                $splits[] = [
                    'time' => $split->getTime()
                ];
            }

            $personalBestsArray[] = [
                'id' => $pb->getId(),
                'time' => $pb->getTime(),
                'user' => [
                    'id' => $pb->getUser()->getId(),
                    'username' => $pb->getUser()->getUsername(),
                ],
                'date' => $pb->getDate()->format('d-m-Y'), // Format de la date
                'splits' => $splits
                // Ajoute d'autres champs si tu veux
            ];
        }

        $totalCount = $personalBestRepository->countByTrack($track, $usernameFilter, $flagOldPb);

        $totalPages = (int) ceil($totalCount / $limit);
        
        return new JsonResponse([
            'personalBests' => $personalBestsArray,
            'totalPages' => $totalPages,
            'currentPage' => $page,
            'totalCount' => $totalCount
        ]);
    }

    #[Route('/api/track/get-matching/', name: 'api_track_get_matching')]
    public function apiGetAllTracksMatching(Request $request): JsonResponse
    {
        $matchingValue = json_decode($request->getContent(), true)['matchingValue'];

        if($matchingValue === "")
        {
            return new JsonResponse([
                'matchedTracks' => []
            ]);
        }

        $matchedTracks = $this->trackRepository->getAllTracksMatching($matchingValue);

        return new JsonResponse([
            'matchedTracks' => $matchedTracks
        ]);
    }
}
