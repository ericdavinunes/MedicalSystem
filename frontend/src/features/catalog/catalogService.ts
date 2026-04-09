import { restClient } from '../../lib/restClient';
import type { Doctor, Patient, Specialty } from '../../types/api';

export async function getDoctors() {
  const { data } = await restClient.get<Doctor[]>('/doctors');
  return data;
}

export async function getPatients() {
  const { data } = await restClient.get<Patient[]>('/patients');
  return data;
}

export async function getSpecialties() {
  const { data } = await restClient.get<Specialty[]>('/specialties');
  return data;
}
