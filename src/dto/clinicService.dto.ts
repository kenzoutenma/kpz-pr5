export interface CreateClinicServiceDto {
  name: string;
  category: string;
  basePrice: string | number;
  durationMinutes: number;
}

export type UpdateClinicServiceDto = Partial<CreateClinicServiceDto>;
