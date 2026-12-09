<?php

namespace App\Controller;

use App\Entity\Character;
use App\Entity\Kart;
use App\Entity\Track;
use App\Entity\User;
use App\Repository\PersonalBestRepository;
use App\Repository\UserRepository;
use App\Service\PersonalBestService;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Bundle\SecurityBundle\Security;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\PasswordHasher\Hasher\UserPasswordHasherInterface;
use Symfony\Component\Routing\Annotation\Route;

class UserController extends AbstractController
{
    public function __construct(private UserRepository $userRepository)
    {

    }

    #[Route('/dashboard/{username}', name: 'app_user_dashboard', defaults: ['username' => null])]
    public function indexWebsite(?string $username): Response
    {
        $user = $this->userRepository->findOneBy(['username' => $username]);

        if($username != null && !$user) {
            return $this->render('user/dashboard.html.twig', [
                'username' => $username
            ]);
        }
        $currentUser = $this->getUser();
        if($user && $user->getUsername() === $currentUser->getUsername()) {
            return $this->redirectToRoute('app_user_dashboard', ['username' => ""]);
        }

        return $this->render('user/dashboard.html.twig', [
            "username" => $user === null ? $currentUser->getUsername() : $user->getUsername()
        ]);
    }

    #[Route('/api/user/{username}', name: 'api_user_get')]
    public function getUserApi(string $username, UserRepository $userRepo): JsonResponse
    {
        $user = $userRepo->findOneBy(['username' => $username]);

        if (!$user) {
            return new JsonResponse(['error' => 'Utilisateur non trouvé'], 404);
        }

        return $this->json([
            'user' => [
                'id' => $user->getId(),
                'username' => $user->getUsername(),
            ]
        ]);
    }

    #[Route('/api/dashboard/{username}', name: 'api_user_dashboard', methods: ['GET'], defaults: ['username' => null])]
    public function getUserDashboard(?string $username, Security $security): JsonResponse
    {
        if (!$username) {
            $user = $security->getUser();
        } else {
            $user = $this->userRepository->findOneBy(['username' => $username]);
        }

        if (!$user) {
            return new JsonResponse(['error' => 'Utilisateur non trouvé'], 404);
        }

        $isCurrentUser = false;
        if($security->getUser() && $user->getUsername() === $security->getUser()->getUsername()) {
            // Si l'utilisateur est connecté et que c'est son propre dashboard
            $isCurrentUser = true;
        }

        $preferences = $this->getUserPreferences($user);

        // if()
        // {
        //     $trackname = $track->getTrackName();
        // }

        // Statistics part


        $statistics = $this->userRepository->getUserStatistics($user);

        // dd($statistics);

        return new JsonResponse([
            'user' => [
                'id'            => $user->getId(),
                'username'      => $user->getUsername(),
                'preferences'   => $preferences,
                'statistics'    => $statistics,
            ],
            'isCurrentUser'     => $isCurrentUser,
        ]);
        // avec toutes les données
    }

    private function getUserPreferences(User $user)
    {
        $preferences = [];

        $track      = $user->getPreferredMap();
        $trackname  = $track === null ? "Aucune track préférée." : $track->getTrackName();

        $kart       = $user->getPreferredKart();
        $kartAlt    = "Aucun";
        $kartIcon   = "basedImage";
        if($kart !== null)
        {
            $kartAlt    = $kart->getName();
            $kartIcon   = $kart->getSpritePath();
        }

        $character      = $user->getPreferredCharacter();
        $characterAlt   = "Aucun";
        $characterIcon  = "basedImage";
        if($character !== null)
        {
            $characterAlt   = $character->getName();
            $characterIcon  = $character->getSpritePath();
        }

        
        $preferences = [
            "track"     => $trackname,
            "kart"      => $kartIcon,
            "character" => $characterIcon,
            "trackId"     => $track?->getId(),
            "kartId"      => $kart?->getId(),
            "characterId" => $character?->getId(),
        ];


        return $preferences;
    }

    #[Route('/api/users/search', name: 'api_user_search', methods: ['GET'])]
    public function searchUsers(Request $request): JsonResponse
    {
        $q = trim($request->query->getString('q'));

        return new JsonResponse([
            'matchingUsers' => mb_strlen($q) < 2 ? [] : $this->userRepository->getMatchingUsers($q),
        ]);
    }

    #[Route('/api/verify-connection/user/', name: 'api_verify_connection_user', methods: ['GET'])]
    public function checkUserConnected(Security $security): JsonResponse
    {
        $user = $security->getUser();

        if (!$user instanceof User) {
            return new JsonResponse([
                'user'          => null,
                'userConnected' => false,
                'isUserAdmin'   => false,
            ], 200);
        }

        return new JsonResponse([
            'user' => [
                "id"          => $user->getId(),
                "username"    => $user->getUsername(),
                "preferences" => $this->getUserPreferences($user),
            ],
            'userConnected' => true,
            'isUserAdmin'   => $user->isAdministrator(),
        ], 200);
    }

    #[Route('/api/user/get-matching/', name:'api_user_get_matching')]
    public function getMatchingUsers(Request $request): JsonResponse
    {
        $matchingValue = json_decode($request->getContent(), true)['matchingValue'];

        if($matchingValue === "")
        {
            return new JsonResponse([
                'matchedUsers' => []
            ]);
        }

        $matchingUsers = $this->userRepository->getMatchingUsers($matchingValue);

        return new JsonResponse([
            'matchingUsers' => $matchingUsers
        ]);
    }

    // Profile


    #[Route('/profile', name: 'profile_user')]
    public function profileUser(Security $security): Response
    {
        $user = $security->getUser();
        if($user === null)
        {
            return $this->redirectToRoute("app_login");
        }

        return $this->render('user/profile.html.twig', [
            "user" => $user
        ]);
    }

    #[Route('/api/user/save-preferences/', name: 'api_user_save_preferences', methods: ['POST'])]
    public function apiUserSavePreferences(Request $request, EntityManagerInterface $em): JsonResponse
    {
        $user = $this->getUser();
        if (!$user instanceof User) {
            return new JsonResponse(['error' => 'Non authentifié'], 401);
        }

        $preferences = json_decode($request->getContent(), true)['preferences'] ?? null;
        if (!is_array($preferences)) {
            return new JsonResponse(['error' => 'Payload invalide'], 400);
        }

        $fields = [
            'kartId'      => [Kart::class,      'setPreferredKart'],
            'characterId' => [Character::class, 'setPreferredCharacter'],
            'mapId'       => [Track::class,     'setPreferredMap'],
        ];

        foreach ($fields as $key => [$class, $setter]) {
            $id = $preferences[$key] ?? null;
            $entity = null;

            if ($id !== null && $id !== '') {
                $entity = $em->find($class, $id);
                if (!$entity) {
                    return new JsonResponse(['error' => "$key introuvable"], 404);
                }
            }
            $user->$setter($entity);
        }

        $em->flush();

        return new JsonResponse(['success' => true]);
    }
}