<?php

namespace App\Controller;

use App\Entity\Character;
use App\Entity\Kart;
use App\Entity\PersonalBest;
use App\Entity\Track;
use App\Entity\User;
use App\Enum\PBStatut;
use App\Repository\PersonalBestRepository;
use App\Service\PersonalBestService;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Bundle\SecurityBundle\Security;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Mailer\MailerInterface;
use Symfony\Component\Mime\Email;
use Symfony\Component\Routing\Annotation\Route;
use Symfony\Component\Security\Http\Attribute\IsGranted;
use SymfonyCasts\Bundle\VerifyEmail\VerifyEmailHelperInterface;

class AdminController extends AbstractController
{

    public function __construct(private EntityManagerInterface $em)
    {

    }

    #[Route("/admin/list/personal-best", name:"admin_liste_pbs")]
    public function adminListePb(Security $security): Response
    {
        if(!$security->isGranted("ROLE_ADMIN"))
        {
            // TODO Faire la page 404 not found
            // return $this->render("not_found.html.twig");
        }

        return $this->render("/admin/pbList.html.twig");
    }    
    
    #[Route("/admin/list/users", name:"admin_liste_users")]
    public function adminListUsers(Security $security): Response
    {
        if(!$security->isGranted("ROLE_ADMIN"))
        {
            // TODO Faire la page 404 not found
            // return $this->render("not_found.html.twig");
        }

        return $this->render("/admin/userList.html.twig");
    }

    #[Route("/api/admin/get-all-users/", name:"api_admin_get_all_users", methods:["POST"])]
    public function apiAdminGetAllUsers(Security $security, Request $request)
    {
        if(!$security->isGranted("ROLE_ADMIN"))
        {
            return new JsonResponse([
                "statut" => "error", 
                "message" => "Vous n'êtes pas autorisés"
            ], 403);
        }

        $content = json_decode($request->getContent(), true);

        $page           = $content['currentPage'];
        $limit          = $content['limit'];
        $offset         = ($page - 1) * $limit;

        $users = $this->em->getRepository(User::class)->getUsersWithPagination($offset, $limit);

        // dd($users);

        // $usersJson = [];
        // foreach($users as $user)
        // {
        //     $usersJson[] = [
        //         "id" => $user["username"],
        //         "username" => $user->getUsername(),
        //         "email" => $user->getEmail(),
        //     ];
        // }

    //   $bests      = $personalBestService->getPBForUser($user, $sortBy, $flagOldPb, $offset, $limit, $trackFilter);
   


        $totalCount = $this->em->getRepository(User::class)->countUsers();

        $totalPages = (int) ceil($totalCount / $limit);
        
        return new JsonResponse([
            "users" => $users,
            'totalPages' => $totalPages,
            'currentPage' => $page,
            'totalCount' => $totalCount
        ]);
    }

    #[Route("/api/admin/user/{id}/edit", name:"api_admin_edit", methods:["PATCH"])]
    public function apiAdminEditUser(Request $request, Security $security, $id, VerifyEmailHelperInterface $verifyEmailHelper,
        MailerInterface $mailer): JsonResponse
    {
        if(!$security->isGranted("ROLE_ADMIN"))
        {
            return new JsonResponse([
                "statut" => "error", 
                "message" => "Vous n'êtes pas autorisés"
            ], 403);
        }

        $user = $this->em->getRepository(User::class)->find($id);
        $content = json_decode($request->getContent(), true);

        if($user === null)
        {
            return new JsonResponse([
                "statut" => "error",
                "message" => "Utilisateur introuvable."
            ]);
        }

    //    dd($content);
        if($user->getEmail() !== $content["email"])
        {
            // On vérifie si un user existe avec ce username
            $existingUser = $this->em->getRepository(User::class)->getExistingUserByEmail($content["email"]);

            if($existingUser === null)
            {

                $user->setEmail($content["email"]);
                $user->setIsVerified(false);
                // Envoi d'un nouvel email de confirmation
    
                // lien de vérif signé
                $signatureComponents = $verifyEmailHelper->generateSignature(
                    'app_verify_email', // nom de la route de vérif
                    $user->getId(),
                    $content["email"],
                    ['id' => $user->getId()]
                );
    
                // envoi de l'email
                $email = (new Email())
                    ->from('noreply@tonsite.com')
                    ->to($user->getEmail())
                    ->subject('Confirme ton adresse email')
                    ->html('<a href="' . $signatureComponents->getSignedUrl() . '">Clique ici pour confirmer ton compte</a>');
    
                $mailer->send($email);
    
                $this->em->flush();
            } else {
                return new JsonResponse([
                    "statut" => "error",
                    "message" => "Un utilisateur existe déjà avec cet email."
                ]);
            }

        }

        // dump($content["username"]);
        // dump($user->getUsername());
        // die;
        if($user->getUsername() !== $content["username"])
        {
            // On vérifie si un user existe avec ce username
            $existingUser = $this->em->getRepository(User::class)->getExistingUserByUsername($content["username"]);
            
            // dd($existingUser);
            if($existingUser === null)
            {
                $user->setUsername($content["username"]);

                $this->em->flush();
            } else {
                return new JsonResponse([
                    "statut" => "error",
                    "message" => "Un utilisateur existe déjà avec ce pseudo."
                ]);
            }

        }

        if($user->getPreferredCharacter() === null || $user->getPreferredCharacter()->getId() !== $content["characterId"])
        {
            $newCharacter = $this->em->getRepository(Character::class)->find($content["characterId"]);

            if($newCharacter !== null)
            {
                $user->setPreferredCharacter($newCharacter);
                $this->em->flush();
            } else {
                return new JsonResponse([
                    "statut" => "error",
                    "message" => "Une erreur est survenue."
                ]);
            }
        }

        if($user->getPreferredKart() === null || $user->getPreferredKart()->getId() !== $content["kartId"])
        {
            $newKart = $this->em->getRepository(Kart::class)->find($content["kartId"]);

            if($newKart !== null)
            {
                $user->setPreferredKart($newKart);
                $this->em->flush();
            } else {
                return new JsonResponse([
                    "statut" => "error",
                    "message" => "Une erreur est survenue."
                ]);
            }
        }  
        
        if($user->getPreferredMap() === null || $user->getPreferredMap()->getId() !== $content["trackId"])
        {
            $newTrack = $this->em->getRepository(Track::class)->find($content["trackId"]);

            if($newTrack !== null)
            {
                $user->setPreferredMap($newTrack);
                $this->em->flush();
            } else {
                return new JsonResponse([
                    "statut" => "error",
                    "message" => "Une erreur est survenue."
                ]);
            }
        }


        return new JsonResponse([
            "statut" => "success",
            "message" => "Modification effectuée avec succès."
        ]);
    }

    #[Route('/api/admin/personal-bests/list/', name: 'api-admin-personal-bests-list', methods: ['POST'])]
    public function apiAdminGetPersonalBest(Request $request, Security $security, PersonalBestService $personalBestService, PersonalBestRepository $personalBestRepository): JsonResponse
    {
        if(!$security->isGranted("ROLE_ADMIN"))
        {
            return new JsonResponse([
                "statut" => "error", 
                "message" => "Vous n'êtes pas autorisés"
            ], 403);
        }

        // dd($request->getContent());
        $content        = json_decode($request->getContent(), true);
        $sortBy         = $content['sortBy']; 
        $trackFilter    = $content['trackFilter'];
        $usernameFilter = $content['usernameFilter'];

        $page           = $content['currentPage'];
        $limit          = $content['limit'];
        $flagPBValider  = $content['flagPBValider'];
        $offset         = ($page - 1) * $limit;

        // dd($content);


        $bests      = $personalBestService->adminGetPB($sortBy, $offset, $limit, $trackFilter, $usernameFilter, $flagPBValider);
   
        $totalCount = $personalBestRepository->adminCountPB($trackFilter, $usernameFilter, $flagPBValider);

        $totalPages = (int) ceil($totalCount / $limit);

        return new JsonResponse([
            'personalBests' => $bests['personalBests'],
            'totalPages' => $totalPages,
            'currentPage' => $page,
            'totalCount' => $totalCount
        ]);
    }
    #[Route('/api/admin/personal-bests/bulk-update-statut/', name: 'api_admin_personal_bests_bulk_update_statut', methods: ['POST'])]
    public function apiAdminBulkUpdatePersonalBestStatut(Request $request, Security $security): JsonResponse
    {
        if (!$security->isGranted("ROLE_ADMIN")) {
            return new JsonResponse([
                "statut" => "error",
                "message" => "Vous n'êtes pas autorisés"
            ], 403);
        }

        $content = json_decode($request->getContent(), true);

        $ids       = $content['ids'] ?? null;
        $statutRaw = $content['statut'] ?? null;

        if (!is_array($ids) || count($ids) === 0) {
            return new JsonResponse([
                "statut" => "error",
                "message" => "Aucun temps sélectionné."
            ], 400);
        }

        // Conversion en enum (null si la valeur n'existe pas dans PBStatut)
        $statut = is_string($statutRaw) ? PBStatut::tryFrom($statutRaw) : null;

        // On n'autorise que l'acceptation ou le refus (pas de retour à "pending")
        if ($statut === null || $statut === PBStatut::PENDING) {
            return new JsonResponse([
                "statut" => "error",
                "message" => "Statut invalide."
            ], 400);
        }

        // On ne garde que des entiers uniques
        $ids = array_values(array_unique(array_filter(array_map('intval', $ids))));

        $personalBests = $this->em->getRepository(PersonalBest::class)->findBy(['id' => $ids]);

        $updatedCount = 0;
        foreach ($personalBests as $pb) {
            $pb->setStatut($statut);
            $updatedCount++;
        }

        $this->em->flush();

        return new JsonResponse([
            "statut" => "success",
            "message" => $updatedCount . " temps mis à jour avec succès.",
            "updatedCount" => $updatedCount
        ], 200);
    }
}