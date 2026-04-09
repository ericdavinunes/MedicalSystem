export interface AuthUser {
  id: string;
  email: string;
  role: 'PATIENT' | 'DOCTOR' | string;
}

export interface LoginResponse {
  token: string;
  user: AuthUser;
}

export interface Specialty {
  id: string;
  name: string;
}

export interface Doctor {
  id: string;
  name: string;
  userId: string;
  specialties?: Specialty[];
}

export interface Patient {
  id: string;
  name: string;
  userId: string;
  medicalRecord?: string;
}

export interface Appointment {
  id: string;
  doctorId: string;
  patientId: string;
  date: string;
  status: 'SCHEDULED' | 'CANCELLED' | 'COMPLETED' | string;
}

export interface RegisterDoctorInput {
  name: string;
  email: string;
  password: string;
  specialtyIds: string[];
}

export interface RegisterPatientInput {
  name: string;
  email: string;
  password: string;
}

export interface CreateAppointmentInput {
  doctorId: string;
  patientId: string;
  date: string;
}
