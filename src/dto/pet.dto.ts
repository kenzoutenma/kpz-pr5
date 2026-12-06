import { PetSex } from 'orm/entities/pets/types';

export interface CreatePetDto {
  name: string;
  species: string;
  breed?: string;
  birthDate?: string;
  sex: PetSex;
  chipNumber?: string;
  ownerId: number;
}

export type UpdatePetDto = Partial<CreatePetDto>;
