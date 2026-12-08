<?php

namespace App\Controller;

use App\Entity\PersonalBest;
use App\Entity\Split;
use App\Entity\Track;
use App\Entity\User;
use App\Enum\PBStatut;
use App\Repository\CharacterRepository;
use App\Repository\KartRepository;
use App\Repository\PersonalBestRepository;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;
use App\Repository\TrackRepository;
use App\Repository\UserRepository;
use App\Service\PersonalBestService;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\SecurityBundle\Security;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;

class PersonalBestController extends AbstractController
{
    public function __construct(private EntityManagerInterface $em)
    {
        $this->em = $em;
    }

    #[Route('/personal-best/add/{id}', name: 'personal_best_ajouter')]
    public function ajouterPersonalBests(int $id): Response
    {
        return $this->render('personal_best/ajouter.html.twig', [
            'trackId' => $id,
        ]);
    }

    #[Route('/api/personal-best/add', name: 'api_personal_best_ajouter', options: ['expose' => true])]
    public function apiAjouterPersonalBests(Request $request,
                                            PersonalBestRepository $personalBestRepository,
                                            KartRepository $kartRepository,
                                            CharacterRepository $characterRepository): Response
    {
        try {
            $data = json_decode($request->getContent(), true); // true pour avoir un tableau associatif

            if (json_last_error() !== JSON_ERROR_NONE) {
                throw new \Exception('Invalid JSON data');
            }

            if (!isset($data['track'])) {
                throw new \Exception('Track not specified');
            }

            $track = $this->em->getRepository(Track::class)->find($data['track']);

            if (!$track) {
                throw new \Exception('Track not found');
            }

            // On vérifie si l'utilisateur a bien mentionné un kart et un personnage
            if ($data['character'] === "" || $data['kart'] === "") {
                return new JsonResponse([
                    'statut' => 'error',
                    'message' => 'Veuillez spécifier un kart et un personnage.'
                 ]);
            }

            // On récupère le kart et le personnage
            $kart = $kartRepository->find($data['kart']);
            $character = $characterRepository->find($data['character']);

            if (!$kart || !$character) {
                return new JsonResponse([
                    'statut' => 'error',
                    'message' => 'Vous avez déjà un meilleur temps pour cette course.'
                ]);
            }

            $currentBestPB = $personalBestRepository->getBestPBForTrackAndUser($track, $this->getUser());

            if ($currentBestPB && $currentBestPB->getTime() <= $data['time']) {
                return new JsonResponse([
                    'statut' => 'error',
                    'message' => 'Vous avez déjà un meilleur temps pour cette course.'
                ]);
            }

            // Créer une nouvelle entité PersonalBest
            $personalBest = new PersonalBest();
            $personalBest->setTrack($track)
                        ->setTime($data['time']);
            $personalBest->setDate(new \DateTime()); // Définir la date actuelle
            $personalBest->setKart($kart);
            $personalBest->setCharacter($character);
            $personalBest->setStatut(PBStatut::PENDING);

            foreach ($data['splits'] as $splitData) {
                $split = new Split();
                $split->setPersonalBest($personalBest);
                $split->setTime($splitData['time']);
                // Assurez-vous de définir d'autres propriétés nécessaires pour Split
                $personalBest->getSplits()->add($split);
            }

            $personalBest->setUser($this->getUser()); // Associer l'utilisateur actuel

            // Enregistrer l'entité PersonalBest
            $this->em->persist($personalBest);
            $this->em->flush();

            return new JsonResponse([
                'statut' => 'success',
                'message' => 'Temps ajouté avec succès'
            ], Response::HTTP_OK);

        } catch (\Exception $e) {
            return new JsonResponse([
                'statut' => 'error',
                'message' => $e->getMessage()
            ], Response::HTTP_BAD_REQUEST);
        }
    }

    #[Route('/api/personal-bests/list/', name: 'api-personal-bests-by-user', methods: ['POST'])]
    public function getPersonalBestByUser(Request $request, Security $security, UserRepository $userRepo, PersonalBestService $personalBestService, PersonalBestRepository $personalBestRepository): JsonResponse
    {
        // dd($request->getContent());
        $content        = json_decode($request->getContent(), true);
        $username       = $content['username'];
        $sortBy         = $content['sortBy']; 
        $flagOldPb      = $content['flagOldPb'];
        $trackFilter    = $content['trackFilter'];
        $statutSort     = $content['statutSortBy'];
        
        $page           = $content['currentPage'];
        $limit          = $content['limit'];
        $offset         = ($page - 1) * $limit;

        // if($security->getUser() && $security->getUser()->getUsername() === $username) {
        //     $username = null;
        // }

        if (!$username || $username === '') {
            $user = $security->getUser();
        } else {
            $user = $userRepo->findOneBy(['username' => $username] );
        }

        if (!$user) {
            return new JsonResponse(['error' => 'Utilisateur pas trouvé dans pbcontroller'], 404);
        }


        // dd($content);


        $bests      = $personalBestService->getPBForUser($user, $sortBy, $flagOldPb, $offset, $limit, $trackFilter, $statutSort);
   
        $totalCount = $personalBestRepository->countByUser($user, $trackFilter, $flagOldPb, $statutSort);

        $totalPages = (int) ceil($totalCount / $limit);

        // dd($bests);

        return new JsonResponse([
            'user' => [
                'id' => $user->getId(),
                'username' => $user->getUsername(),
            ],
            'personalBests' => $bests['personalBests'],
            'totalPages' => $totalPages,
            'currentPage' => $page,
            'totalCount' => $totalCount
        ]);
    }


    #[Route('/api/personal-bests/count', name: 'api_personal_bests_count_self', methods: ['POST'])]
    #[Route('/api/personal-bests/count/{username}', name: 'api_personal_bests_count_user', methods: ['POST'])]
    public function getUserPersonalBestsCount(?string $username = null, Security $security, UserRepository $userRepository, PersonalBestRepository $personalBestRepository): JsonResponse
    {
        if (!$username || $username === '') {
            $user = $security->getUser();
        } else {
            $user = $userRepository->findOneBy(['username' => $username]);
        }

        if (!$user) {
            return new JsonResponse(['error' => 'Utilisateur non trouvé'], 404);
        }

        $personalBestAmount = $personalBestRepository->getAmountOfPB($user);

        return new JsonResponse([
            "user" => [
                "id" => $user->getId(),
                "username" => $user->getUsername(),
            ],
            "amountPB" => $personalBestAmount
        ]);
    }
}