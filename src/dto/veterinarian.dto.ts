export interface CreateVeterinarianDto {
  fullName: string;
  specialization?: string;
  phone?: string;
  serviceIds?: number[];
}

export type UpdateVeterinarianDto = Partial<CreateVeterinarianDto>;
