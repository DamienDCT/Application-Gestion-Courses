<?php

namespace App\Controller;

use App\Entity\PersonalBest;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Bundle\SecurityBundle\Security;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\Routing\Annotation\Route;
use App\ENtity\User;

class CompareController extends AbstractController
{
    public function __construct(private EntityManagerInterface $em)
    {

    }

    #[Route('/compare/', name:"compare_times")]
    public function compareTimes()
    {
        return $this->render("personal_best/compare.html.twig");
    }

    #[Route('/api/personal-bests/compare/{username}', name:"api_personal_bests_compare", defaults:['username' => ''], methods:['POST'])]
    public function apiCompareTimesWith(string $username, Security $security): JsonResponse
    {
        $user = $security->getUser();

        if($user === null)
        {
            return new JsonResponse([
                "statut" => "error",
                "message" => "Il vous faut être connecté pour comparer !"
            ]);
        }

        // On va fetch le second user, puis la comparaison

        $userToCompare = $this->em->getRepository(User::class)->findOneBy(["username" => $username]);

        if($userToCompare === null)
        {
            return new JsonResponse([
                "statut" => "error",
                "message" => "L'utilisateur souhaité est introuvable."
            ]);
        }

        $personalBestCompared = $this->em->getRepository(PersonalBest::class)->compareTimesWith($user, $userToCompare);

        // dd($personalBestCompared);

        return new JsonResponse([
            "comparedTracks"        => $personalBestCompared,
            "currentUserConnected"  => $user->getUsername(),
            "currentUserCompared"   => $userToCompare->getUsername()
        ]);
    }
}