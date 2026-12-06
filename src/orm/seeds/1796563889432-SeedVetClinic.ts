import { MigrationInterface, QueryRunner, getRepository } from 'typeorm';

import { Appointment } from '../entities/appointments/Appointment';
import { ClinicService } from '../entities/clinicServices/ClinicService';
import { Owner } from '../entities/owners/Owner';
import { Pet } from '../entities/pets/Pet';
import { Veterinarian } from '../entities/veterinarians/Veterinarian';

const daysFromNow = (days: number, hour: number) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(hour, 0, 0, 0);
  return d;
};

export class SeedVetClinic1796563889432 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<any> {
    const owners = await getRepository(Owner).save([
      {
        fullName: 'Олена Коваленко',
        phone: '+380501112233',
        email: 'olena.kovalenko@test.com',
        address: 'Київ, вул. Хрещатик 1',
      },
      {
        fullName: 'Андрій Шевченко',
        phone: '+380672223344',
        email: 'andrii.shevchenko@test.com',
        address: 'Львів, вул. Городоцька 15',
      },
      { fullName: 'Марія Бондаренко', phone: '+380933334455', address: 'Одеса, вул. Дерибасівська 7' },
    ]);

    const pets = await getRepository(Pet).save([
      {
        name: 'Барсик',
        species: 'Кіт',
        breed: 'Британська',
        birthDate: '2019-04-12',
        sex: 'M',
        chipNumber: '980000000000001',
        owner: owners[0],
      },
      { name: 'Мурка', species: 'Кіт', breed: 'Сіамська', birthDate: '2020-09-03', sex: 'F', owner: owners[0] },
      {
        name: 'Рекс',
        species: 'Собака',
        breed: 'Німецька вівчарка',
        birthDate: '2018-01-20',
        sex: 'M',
        chipNumber: '980000000000002',
        owner: owners[1],
      },
      { name: 'Бусинка', species: 'Собака', breed: 'Той-тер`єр', birthDate: '2021-06-15', sex: 'F', owner: owners[2] },
      { name: 'Кеша', species: 'Папуга', birthDate: '2022-02-10', sex: 'M', owner: owners[2] },
    ]);

    const services = await getRepository(ClinicService).save([
      { name: 'Консультація', category: 'Огляд', basePrice: '400.00', durationMinutes: 30 },
      { name: 'Вакцинація', category: 'Профілактика', basePrice: '650.00', durationMinutes: 20 },
      { name: 'Чіпування', category: 'Профілактика', basePrice: '500.00', durationMinutes: 15 },
      { name: 'Стерилізація', category: 'Хірургія', basePrice: '2500.00', durationMinutes: 90 },
      { name: 'Аналіз крові', category: 'Діагностика', basePrice: '800.00', durationMinutes: 25 },
    ]);

    const vets = await getRepository(Veterinarian).save([
      {
        fullName: 'Іван Петренко',
        specialization: 'Терапевт',
        phone: '+380441000001',
        services: [services[0], services[1], services[2]],
      },
      {
        fullName: 'Наталія Мельник',
        specialization: 'Хірург',
        phone: '+380441000002',
        services: [services[0], services[3]],
      },
      { fullName: 'Олег Ткаченко', specialization: 'Лаборант', services: [services[0], services[4], services[1]] },
    ]);

    await getRepository(Appointment).save([
      {
        pet: pets[0],
        veterinarian: vets[0],
        service: services[1],
        scheduledAt: daysFromNow(-14, 10),
        status: 'COMPLETED',
      },
      {
        pet: pets[1],
        veterinarian: vets[1],
        service: services[3],
        scheduledAt: daysFromNow(-3, 9),
        status: 'COMPLETED',
      },
      {
        pet: pets[2],
        veterinarian: vets[2],
        service: services[4],
        scheduledAt: daysFromNow(2, 11),
        status: 'CONFIRMED',
      },
      { pet: pets[3], veterinarian: vets[0], service: services[2], scheduledAt: daysFromNow(5, 14) },
      {
        pet: pets[4],
        veterinarian: vets[2],
        service: services[0],
        scheduledAt: daysFromNow(7, 16),
        status: 'CANCELLED',
        cancelReason: 'Власник захворів',
      },
    ]);
  }

  public async down(queryRunner: QueryRunner): Promise<any> {
    console.log('Not implemented');
  }
}
