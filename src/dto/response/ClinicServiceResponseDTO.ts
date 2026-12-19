import { ClinicService } from 'orm/entities/clinicServices/ClinicService';

import { VeterinarianResponseDTO } from './VeterinarianResponseDTO';

// Public shape of a clinic service; basePrice is a number (Postgres numeric comes back as a string).
export class ClinicServiceResponseDTO {
  id: number;
  name: string;
  category: string;
  basePrice: number;
  durationMinutes: number;
  veterinarians?: VeterinarianResponseDTO[];

  constructor(service: ClinicService) {
    this.id = service.id;
    this.name = service.name;
    this.category = service.category;
    this.basePrice = Number(service.basePrice);
    this.durationMinutes = service.durationMinutes;
    this.veterinarians = service.veterinarians?.map((vet) => new VeterinarianResponseDTO(vet));
  }
}
