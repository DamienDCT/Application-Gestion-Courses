<?php

namespace App\Controller;

use App\Entity\User;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Bundle\SecurityBundle\Security;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\PasswordHasher\Hasher\UserPasswordHasherInterface;
use Symfony\Component\Routing\Annotation\Route;

class MainController extends AbstractController
{
    #[Route('/', name: 'app_homepage_index')]
    public function index(Security $security): Response
    {
        if($security->getUser())
        {
            return $this->redirectToRoute("app_user_dashboard");
        } else {
            return $this->redirectToRoute("app_login");
        }

        // return $this->render('base.html.twig');
    }
}