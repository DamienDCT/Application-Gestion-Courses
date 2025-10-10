<?php

namespace App\Controller;

use App\Entity\Character;
use App\Repository\CharacterRepository;
use App\Repository\KartRepository;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\Routing\Annotation\Route;

class CharacterController extends AbstractController
{
    public function __construct(private CharacterRepository $characterRepository)
    {

    }

    #[Route('/api/characters/get-all-characters', name: 'api_characters_get_all')]
    public function apiGetAllCharacters(): JsonResponse
    {

        
        $characters = $this->characterRepository->findAll();

        $charactersArray = array_map(function(Character $character) {
            return [
                'id' => $character->getId(),
                'name' => $character->getName(),
                'sprite_path' => $character->getSpritePath(),
            ];
        }, $characters);

        return $this->json([
            'characters' => $charactersArray,
        ]);
    }
}