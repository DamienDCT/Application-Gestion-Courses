<?php

namespace App\Controller;

use App\Entity\Kart;
use App\Repository\KartRepository;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\Routing\Annotation\Route;

class KartController extends AbstractController
{
    public function __construct(private KartRepository $kartRepository)
    {
        
    }

    #[Route('/api/karts/get-all-karts', name: 'api_karts_get_all')]
    public function apiGetAllKarts(): JsonResponse
    {
        $karts = $this->kartRepository->findAll();

        $kartsArray = array_map(function(Kart $kart) {
            return [
                'id' => $kart->getId(),
                'name' => $kart->getName(),
                'sprite_path' => $kart->getSpritePath(),
            ];
        }, $karts);

        return $this->json([
            'karts' => $kartsArray,
        ]);
    }
}