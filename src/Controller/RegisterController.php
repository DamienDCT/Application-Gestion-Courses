<?php

namespace App\Controller;

use App\Entity\User;
use App\Repository\UserRepository;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Mailer\MailerInterface;
use Symfony\Component\Mime\Email;
use Symfony\Component\PasswordHasher\Hasher\UserPasswordHasherInterface;
use Symfony\Component\Routing\Annotation\Route;
use Symfony\Component\Routing\Generator\UrlGeneratorInterface;
use SymfonyCasts\Bundle\VerifyEmail\Exception\VerifyEmailExceptionInterface;
use SymfonyCasts\Bundle\VerifyEmail\VerifyEmailHelperInterface;

class RegisterController extends AbstractController
{
    public function __construct(private UserRepository $userRepository)
    {

    }

    #[Route('/register', name:"register")]
    public function register()
    {
        return $this->render("/security/register.html.twig");
    }

    #[Route('/api/register/', name: 'api_register', methods: ['POST'])]
    public function apiRegister(
        Request $request, 
        EntityManagerInterface $em,
        UserPasswordHasherInterface $hasher,
        UserRepository $userRepository,
        VerifyEmailHelperInterface $verifyEmailHelper,
        MailerInterface $mailer,
        UrlGeneratorInterface $urlGenerator
        
        ): JsonResponse
    {
        $data = json_decode($request->getContent(), true);

        $email                  = $data['email'] ?? '';
        $username               = $data['pseudo'] ?? '';
        $password               = $data['password'] ?? '';
        $confirmedPassword      = $data['confirmedPassword'] ?? '';

        // dd($username);
        if(strlen($username) < 5)
        {
            return new JsonResponse(['statut' => 'error', 'message' => 'Le pseudo doit faire plus de 5 caractères'], 200);
        }

        if ($password !== $confirmedPassword) {
            return new JsonResponse(['statut' => 'error', 'message' => 'Les mots de passe ne correspondent pas'], 200);
        }

        // Double vérification de la sécurité du mot de passe par rapport au front
        if(!$this->checkPassword($password))
        {
            return new JsonResponse(['statut' => 'error', 'message' => 'Le mot de passe ne respecte pas les conventions'], 200);
        }

        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            return new JsonResponse(['statut' => 'error', 'message' => 'Email invalide'], 200);
        }
// JsonResponse(['statut' => 'error', 'message' => 'Mot de passe trop court'], 200);

        $existingUser = $em->getRepository(User::class)->getExistingUser($username, $email);

        if ($existingUser !== null) {
            if($email === $existingUser['email'])
            {
                return new JsonResponse(['statut' => 'error', 'message' => 'Email déjà utilisé'], 200);
            }
            if($username === $existingUser['username'])
            {
                return new JsonResponse(['statut' => 'error', 'message' => 'Pseudo déjà utilisé'], 200);
            }
        }        

        $user = new User();
        $user->setEmail($email);
        $user->setUsername($username);
        $user->setPassword($hasher->hashPassword($user, $password));

        $user->setIsVerified(false);
        $em->persist($user);
        $em->flush();

        // lien de vérif signé
        $signatureComponents = $verifyEmailHelper->generateSignature(
            'app_verify_email', // nom de la route de vérif
            $user->getId(),
            $user->getEmail(),
            ['id' => $user->getId()]
        );

        // envoi de l'email
        $email = (new Email())
            ->from('noreply@tonsite.com')
            ->to($user->getEmail())
            ->subject('Confirme ton adresse email')
            ->html('<a href="' . $signatureComponents->getSignedUrl() . '">Clique ici pour confirmer ton compte</a>');

        $mailer->send($email);

       // return $this->json(['message' => 'Email envoyé !']);
        // $em->persist($user);
        // $em->flush();

        return new JsonResponse(['statut' => 'success', 'message' => 'Inscription réussie ! Veuillez vérifier votre email'], 201);
    }

    // #[Route('/register/success', name: 'app_register_success')]
    // public function registrationSuccess(): Response
    // {
    //     return $this->render('security/registration-success.html.twig');
    // }

    #[Route('/verify/email', name: 'app_verify_email')]
    public function verifyUserEmail(
        Request $request,
        VerifyEmailHelperInterface $verifyEmailHelper,
        UserRepository $userRepository,
        EntityManagerInterface $em
    ) {
        $userId = $request->query->get('id');
        $user = $userRepository->find($userId);

        if (!$user) {
            throw $this->createNotFoundException();
        }

        try {
            $verifyEmailHelper->validateEmailConfirmationFromRequest($request, $user->getId(), $user->getEmail());
            $user->setIsVerified(true);

            $em->flush();

            return $this->redirect('/login?verified=1'); // ou n'importe quelle page
        } catch (VerifyEmailExceptionInterface $e) {
            return $this->json(['error' => 'Lien invalide ou expiré.'], 400);
        }
    }

    #[Route('/test-mail', name: 'app_test_mail')]
    public function testMail(MailerInterface $mailer): Response
    {
        $email = (new Email())
            ->from('test@localhost')
            ->to('dev@localhost')
            ->subject('Test Mail 🚀')
            ->text('Hello depuis Symfony');

        $mailer->send($email);

        return new Response('Mail envoyé !');
    }

    private function checkPassword($password): bool
    {
        $passwordLengthCheck        = strlen($password) >= 8;

        $passwordUppercaseCheck     = preg_match("/[A-Z]/", $password);

        $passwordSpecialCharCheck   = preg_match('/[!@#$%^&*(),.?":{}\[\]|<>_\-+=\/\\\\`~;]/', $password);

        return $passwordLengthCheck && $passwordSpecialCharCheck && $passwordUppercaseCheck;
    }
}