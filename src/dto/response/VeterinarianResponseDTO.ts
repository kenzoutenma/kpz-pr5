import { Veterinarian } from 'orm/entities/veterinarians/Veterinarian';

import { ClinicServiceResponseDTO } from './ClinicServiceResponseDTO';

// Public shape of a veterinarian with the services they perform.
export class VeterinarianResponseDTO {
  id: number;
  fullName: string;
  specialization: string;
  phone: string;
  services?: ClinicServiceResponseDTO[];

  constructor(vet: Veterinarian) {
    this.id = vet.id;
    this.fullName = vet.fullName;
    this.specialization = vet.specialization;
    this.phone = vet.phone;
    this.services = vet.services?.map((service) => new ClinicServiceResponseDTO(service));
  }
}
