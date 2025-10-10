<?php

namespace App\Controller;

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

        return new JsonResponse([
            'user' => [
                'id'        => $user->getId(),
                'username'  => $user->getUsername(),
            ],
            'isCurrentUser' => $isCurrentUser,
        ]);
        // avec toutes les données
    }

    #[Route('/api/verify-connection/user/', name: 'api_verify_connection_user', methods: ['GET'])]
    public function checkUserConnected(Security $security): JsonResponse
    {
        $user           = $security->getUser();

        $isUserAdmin    = $user === null ? false : $user->isAdministrator();

        return new JsonResponse(['userConnected' => $user != null, 'isUserAdmin' => $isUserAdmin], 200);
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

}