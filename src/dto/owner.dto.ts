export interface CreateOwnerDto {
  fullName: string;
  phone: string;
  email?: string;
  address?: string;
}

export type UpdateOwnerDto = Partial<CreateOwnerDto>;
