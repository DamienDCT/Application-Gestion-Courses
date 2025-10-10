<?php
namespace App\Enum;

enum PBStatut: string
{
    case REFUSED = 'refused';
    case APPROVED = 'approved';
    case PENDING = 'pending';
}