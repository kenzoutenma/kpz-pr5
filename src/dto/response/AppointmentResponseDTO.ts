import { Appointment } from 'orm/entities/appointments/Appointment';
import { AppointmentStatus } from 'orm/entities/appointments/types';

import { ClinicServiceResponseDTO } from './ClinicServiceResponseDTO';
import { PetResponseDTO } from './PetResponseDTO';
import { VeterinarianResponseDTO } from './VeterinarianResponseDTO';

// Public shape of an appointment: related records are nested objects, the raw petId / veterinarianId / serviceId are hidden.
export class AppointmentResponseDTO {
  id: number;
  scheduledAt: Date;
  status: AppointmentStatus;
  cancelReason: string;
  pet?: PetResponseDTO;
  veterinarian?: VeterinarianResponseDTO;
  service?: ClinicServiceResponseDTO;

  constructor(appointment: Appointment) {
    this.id = appointment.id;
    this.scheduledAt = appointment.scheduledAt;
    this.status = appointment.status;
    this.cancelReason = appointment.cancelReason;
    this.pet = appointment.pet && new PetResponseDTO(appointment.pet);
    this.veterinarian = appointment.veterinarian && new VeterinarianResponseDTO(appointment.veterinarian);
    this.service = appointment.service && new ClinicServiceResponseDTO(appointment.service);
  }
}
