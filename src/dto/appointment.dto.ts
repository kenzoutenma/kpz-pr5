import { AppointmentStatus } from 'orm/entities/appointments/types';

export interface CreateAppointmentDto {
  scheduledAt: string;
  status?: AppointmentStatus;
  cancelReason?: string;
  petId: number;
  veterinarianId: number;
  serviceId: number;
}

export type UpdateAppointmentDto = Partial<CreateAppointmentDto>;
