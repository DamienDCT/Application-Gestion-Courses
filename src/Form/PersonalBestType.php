<?php

namespace App\Form;

use Symfony\Component\Form\AbstractType;
use Symfony\Component\Form\Extension\Core\Type\IntegerType;
use Symfony\Component\Form\FormBuilderInterface;
use Symfony\Component\Form\Extension\Core\Type\CollectionType;


class PersonalBestType extends AbstractType
{
    public function buildForm(FormBuilderInterface $builder, array $options)
    {
        $builder
            ->add('time', IntegerType::class, [
                'label' => 'Temps total (ms)',
            ])
            ->add('splits', CollectionType::class, [
                'entry_type' => SplitType::class,
                'allow_add' => true,
                'by_reference' => false,
            ]);
    }
}