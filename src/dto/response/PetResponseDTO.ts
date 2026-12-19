import { Pet } from 'orm/entities/pets/Pet';
import { PetSex } from 'orm/entities/pets/types';

import { AppointmentResponseDTO } from './AppointmentResponseDTO';
import { OwnerResponseDTO } from './OwnerResponseDTO';

// Public shape of a pet; the owner comes as a nested object instead of ownerId.
export class PetResponseDTO {
  id: number;
  name: string;
  species: string;
  breed: string;
  birthDate: string;
  sex: PetSex;
  chipNumber: string;
  owner?: OwnerResponseDTO;
  appointments?: AppointmentResponseDTO[];

  constructor(pet: Pet) {
    this.id = pet.id;
    this.name = pet.name;
    this.species = pet.species;
    this.breed = pet.breed;
    this.birthDate = pet.birthDate;
    this.sex = pet.sex;
    this.chipNumber = pet.chipNumber;
    this.owner = pet.owner && new OwnerResponseDTO(pet.owner);
    this.appointments = pet.appointments?.map((appointment) => new AppointmentResponseDTO(appointment));
  }
}
