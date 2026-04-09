import { graphqlRequest } from '../../lib/graphqlClient';
import type { Appointment, CreateAppointmentInput, RegisterDoctorInput, RegisterPatientInput } from '../../types/api';

const GET_APPOINTMENTS_QUERY = `
  query GetAppointments {
    getAppointments {
      id
      doctorId
      patientId
      date
      status
    }
  }
`;

const CREATE_APPOINTMENT_MUTATION = `
  mutation CreateAppointment($doctorId: ID!, $patientId: ID!, $date: String!) {
    createAppointment(doctorId: $doctorId, patientId: $patientId, date: $date) {
      id
      doctorId
      patientId
      date
      status
    }
  }
`;

const CANCEL_APPOINTMENT_MUTATION = `
  mutation CancelAppointment($id: ID!) {
    cancelAppointment(id: $id) {
      id
      status
    }
  }
`;

const REGISTER_DOCTOR_MUTATION = `
  mutation RegisterDoctor($email: String!, $password: String!, $name: String!, $specialtyIds: [ID!]) {
    registerDoctor(email: $email, password: $password, name: $name, specialtyIds: $specialtyIds) {
      id
      email
      role
    }
  }
`;

const REGISTER_PATIENT_MUTATION = `
  mutation RegisterPatient($email: String!, $password: String!, $name: String!) {
    registerPatient(email: $email, password: $password, name: $name) {
      id
      email
      role
    }
  }
`;

export async function getAppointments() {
  const response = await graphqlRequest<{ getAppointments: Appointment[] }>(GET_APPOINTMENTS_QUERY);
  return response.getAppointments;
}

export async function createAppointment(input: CreateAppointmentInput) {
  const response = await graphqlRequest<{ createAppointment: Appointment }>(CREATE_APPOINTMENT_MUTATION, input);
  return response.createAppointment;
}

export async function cancelAppointment(id: string) {
  const response = await graphqlRequest<{ cancelAppointment: Appointment }>(CANCEL_APPOINTMENT_MUTATION, { id });
  return response.cancelAppointment;
}

export async function registerDoctor(input: RegisterDoctorInput) {
  const response = await graphqlRequest<{ registerDoctor: { id: string } }>(REGISTER_DOCTOR_MUTATION, input);
  return response.registerDoctor;
}

export async function registerPatient(input: RegisterPatientInput) {
  const response = await graphqlRequest<{ registerPatient: { id: string } }>(REGISTER_PATIENT_MUTATION, input);
  return response.registerPatient;
}
