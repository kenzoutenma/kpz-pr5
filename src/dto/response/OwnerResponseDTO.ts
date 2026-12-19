import { Owner } from 'orm/entities/owners/Owner';

import { PetResponseDTO } from './PetResponseDTO';

// Public shape of an owner; createdAt / updatedAt stay internal.
export class OwnerResponseDTO {
  id: number;
  fullName: string;
  phone: string;
  email: string;
  address: string;
  pets?: PetResponseDTO[];

  constructor(owner: Owner) {
    this.id = owner.id;
    this.fullName = owner.fullName;
    this.phone = owner.phone;
    this.email = owner.email;
    this.address = owner.address;
    this.pets = owner.pets?.map((pet) => new PetResponseDTO(pet));
  }
}
