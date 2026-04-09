import { useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { EmptyState } from '../components/EmptyState';
import { SectionCard } from '../components/SectionCard';
import { StatCard } from '../components/StatCard';
import { StatusBanner } from '../components/StatusBanner';
import { cancelAppointment, createAppointment, getAppointments, registerDoctor, registerPatient } from '../features/appointments/appointmentsService';
import { useAuth } from '../features/auth/AuthContext';
import { getDoctors, getPatients, getSpecialties } from '../features/catalog/catalogService';
import type { Appointment, Doctor, Patient, Specialty } from '../types/api';

const initialDoctorForm = {
  name: '',
  email: '',
  password: '',
  specialtyIds: [] as string[],
};

const initialPatientForm = {
  name: '',
  email: '',
  password: '',
};

const initialAppointmentForm = {
  doctorId: '',
  patientId: '',
  date: '',
};

export function DashboardPage() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [specialties, setSpecialties] = useState<Specialty[]>([]);
  const [doctorForm, setDoctorForm] = useState(initialDoctorForm);
  const [patientForm, setPatientForm] = useState(initialPatientForm);
  const [appointmentForm, setAppointmentForm] = useState(initialAppointmentForm);
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'SCHEDULED' | 'CANCELLED' | 'COMPLETED'>('ALL');
  const [search, setSearch] = useState('');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error' | 'info'; message: string } | null>(null);

  const doctorMap = useMemo(() => new Map(doctors.map((doctor) => [doctor.id, doctor.name])), [doctors]);
  const patientMap = useMemo(() => new Map(patients.map((patient) => [patient.id, patient.name])), [patients]);

  const filteredAppointments = useMemo(() => {
    return appointments.filter((appointment) => {
      const doctorName = doctorMap.get(appointment.doctorId) ?? appointment.doctorId;
      const patientName = patientMap.get(appointment.patientId) ?? appointment.patientId;
      const searchValue = `${doctorName} ${patientName} ${appointment.status}`.toLowerCase();
      const matchesSearch = searchValue.includes(search.toLowerCase());
      const matchesStatus = statusFilter === 'ALL' || appointment.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [appointments, doctorMap, patientMap, search, statusFilter]);

  const summary = useMemo(() => ({
    totalAppointments: appointments.length,
    scheduled: appointments.filter((item) => item.status === 'SCHEDULED').length,
    cancelled: appointments.filter((item) => item.status === 'CANCELLED').length,
    doctors: doctors.length,
    patients: patients.length,
  }), [appointments, doctors.length, patients.length]);

  async function loadDashboardData() {
    setLoading(true);

    try {
      const [doctorResponse, patientResponse, appointmentResponse, specialtyResponse] = await Promise.all([
        getDoctors(),
        getPatients(),
        getAppointments(),
        getSpecialties().catch(() => []),
      ]);

      setDoctors(doctorResponse);
      setPatients(patientResponse);
      setAppointments(appointmentResponse);
      setSpecialties(specialtyResponse);

      setAppointmentForm((current) => ({
        doctorId: current.doctorId || doctorResponse[0]?.id || '',
        patientId: current.patientId || patientResponse[0]?.id || '',
        date: current.date,
      }));
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erro ao carregar os dados do painel.';
      setFeedback({ type: 'error', message });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadDashboardData();
  }, []);

  async function handleDoctorSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setFeedback(null);

    try {
      await registerDoctor(doctorForm);
      setDoctorForm(initialDoctorForm);
      await loadDashboardData();
      setFeedback({ type: 'success', message: 'Médico cadastrado com sucesso.' });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erro ao cadastrar médico.';
      setFeedback({ type: 'error', message });
    } finally {
      setSubmitting(false);
    }
  }

  async function handlePatientSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setFeedback(null);

    try {
      await registerPatient(patientForm);
      setPatientForm(initialPatientForm);
      await loadDashboardData();
      setFeedback({ type: 'success', message: 'Paciente cadastrado com sucesso.' });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erro ao cadastrar paciente.';
      setFeedback({ type: 'error', message });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleAppointmentSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setFeedback(null);

    try {
      const formattedDate = new Date(appointmentForm.date).toISOString();
      await createAppointment({ ...appointmentForm, date: formattedDate });
      setAppointmentForm((current) => ({ ...current, date: '' }));
      await loadDashboardData();
      setFeedback({ type: 'success', message: 'Consulta agendada com sucesso.' });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erro ao agendar consulta.';
      setFeedback({ type: 'error', message });
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCancelAppointment(id: string) {
    setSubmitting(true);
    setFeedback(null);

    try {
      await cancelAppointment(id);
      await loadDashboardData();
      setFeedback({ type: 'success', message: 'Consulta cancelada com sucesso.' });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erro ao cancelar consulta.';
      setFeedback({ type: 'error', message });
    } finally {
      setSubmitting(false);
    }
  }

  function handleLogout() {
    logout();
    navigate('/login', { replace: true });
  }

  if (loading) {
    return (
      <main className="dashboard-page dashboard-page--loading">
        <div className="loading-card">
          <span className="spinner" />
          <p>Carregando dados do sistema...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="dashboard-page">
      <header className="dashboard-hero">
        <div>
          <span className="eyebrow">Painel principal</span>
          <h1>Controle operacional do sistema médico</h1>
          <p>
            Gerencie o cadastro de pessoas e acompanhe as consultas com uma interface
            limpa, sem partes fixas e ligada diretamente ao back-end.
          </p>
        </div>

        <div className="dashboard-hero__actions">
          <div className="profile-chip">
            <strong>{user?.email}</strong>
            <span>{user?.role ?? 'Usuário autenticado'}</span>
          </div>
          <button className="button button--ghost" onClick={() => void loadDashboardData()}>
            Atualizar
          </button>
          <button className="button button--danger" onClick={handleLogout}>
            Sair
          </button>
        </div>
      </header>

      {feedback ? <StatusBanner type={feedback.type} message={feedback.message} /> : null}

      <section className="stats-grid">
        <StatCard label="Consultas" value={summary.totalAppointments} helper="Total de registros no sistema" />
        <StatCard label="Agendadas" value={summary.scheduled} helper="Consultas ativas" />
        <StatCard label="Canceladas" value={summary.cancelled} helper="Histórico cancelado" />
        <StatCard label="Médicos" value={summary.doctors} helper="Cadastros disponíveis" />
        <StatCard label="Pacientes" value={summary.patients} helper="Cadastros disponíveis" />
      </section>

      <section className="dashboard-grid">
        <SectionCard title="Cadastrar médico" description="Crie novos usuários do tipo médico pelo GraphQL.">
          <form className="form-grid" onSubmit={handleDoctorSubmit}>
            <label>
              <span>Nome</span>
              <input
                value={doctorForm.name}
                onChange={(event) => setDoctorForm((current) => ({ ...current, name: event.target.value }))}
                required
              />
            </label>

            <label>
              <span>E-mail</span>
              <input
                type="email"
                value={doctorForm.email}
                onChange={(event) => setDoctorForm((current) => ({ ...current, email: event.target.value }))}
                required
              />
            </label>

            <label>
              <span>Senha</span>
              <input
                type="password"
                value={doctorForm.password}
                onChange={(event) => setDoctorForm((current) => ({ ...current, password: event.target.value }))}
                required
              />
            </label>

            <label>
              <span>Especialidades</span>
              <select
                multiple
                value={doctorForm.specialtyIds}
                onChange={(event) => {
                  const values = Array.from(event.target.selectedOptions).map((option) => option.value);
                  setDoctorForm((current) => ({ ...current, specialtyIds: values }));
                }}
              >
                {specialties.length === 0 ? <option value="">Nenhuma especialidade cadastrada</option> : null}
                {specialties.map((specialty) => (
                  <option key={specialty.id} value={specialty.id}>
                    {specialty.name}
                  </option>
                ))}
              </select>
            </label>

            <button type="submit" disabled={submitting}>
              {submitting ? 'Salvando...' : 'Salvar médico'}
            </button>
          </form>
        </SectionCard>

        <SectionCard title="Cadastrar paciente" description="O back-end agora cria o prontuário automaticamente na integração.">
          <form className="form-grid" onSubmit={handlePatientSubmit}>
            <label>
              <span>Nome</span>
              <input
                value={patientForm.name}
                onChange={(event) => setPatientForm((current) => ({ ...current, name: event.target.value }))}
                required
              />
            </label>

            <label>
              <span>E-mail</span>
              <input
                type="email"
                value={patientForm.email}
                onChange={(event) => setPatientForm((current) => ({ ...current, email: event.target.value }))}
                required
              />
            </label>

            <label>
              <span>Senha</span>
              <input
                type="password"
                value={patientForm.password}
                onChange={(event) => setPatientForm((current) => ({ ...current, password: event.target.value }))}
                required
              />
            </label>

            <button type="submit" disabled={submitting}>
              {submitting ? 'Salvando...' : 'Salvar paciente'}
            </button>
          </form>
        </SectionCard>

        <SectionCard title="Agendar consulta" description="Selecione os registros já cadastrados e defina a data da consulta.">
          <form className="form-grid" onSubmit={handleAppointmentSubmit}>
            <label>
              <span>Médico</span>
              <select
                value={appointmentForm.doctorId}
                onChange={(event) => setAppointmentForm((current) => ({ ...current, doctorId: event.target.value }))}
                required
              >
                <option value="">Selecione um médico</option>
                {doctors.map((doctor) => (
                  <option key={doctor.id} value={doctor.id}>
                    {doctor.name}
                  </option>
                ))}
              </select>
            </label>

            <label>
              <span>Paciente</span>
              <select
                value={appointmentForm.patientId}
                onChange={(event) => setAppointmentForm((current) => ({ ...current, patientId: event.target.value }))}
                required
              >
                <option value="">Selecione um paciente</option>
                {patients.map((patient) => (
                  <option key={patient.id} value={patient.id}>
                    {patient.name}
                  </option>
                ))}
              </select>
            </label>

            <label>
              <span>Data e hora</span>
              <input
                type="datetime-local"
                value={appointmentForm.date}
                onChange={(event) => setAppointmentForm((current) => ({ ...current, date: event.target.value }))}
                required
              />
            </label>

            <button type="submit" disabled={submitting || doctors.length === 0 || patients.length === 0}>
              {submitting ? 'Agendando...' : 'Agendar consulta'}
            </button>
          </form>
        </SectionCard>
      </section>

      <SectionCard title="Agenda" description="Consulte, filtre e cancele consultas cadastradas no sistema.">
        <div className="toolbar">
          <input
            className="toolbar__search"
            placeholder="Buscar por médico, paciente ou status"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />

          <div className="toolbar__filters">
            {['ALL', 'SCHEDULED', 'CANCELLED', 'COMPLETED'].map((status) => (
              <button
                key={status}
                className={statusFilter === status ? 'chip chip--active' : 'chip'}
                onClick={() => setStatusFilter(status as typeof statusFilter)}
                type="button"
              >
                {status === 'ALL' ? 'Todos' : status}
              </button>
            ))}
          </div>
        </div>

        {filteredAppointments.length === 0 ? (
          <EmptyState
            title="Nenhuma consulta encontrada"
            description="Cadastre médicos e pacientes para começar a montar a agenda."
          />
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Médico</th>
                  <th>Paciente</th>
                  <th>Data</th>
                  <th>Status</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {filteredAppointments.map((appointment) => {
                  const doctorName = doctorMap.get(appointment.doctorId) ?? 'Médico não encontrado';
                  const patientName = patientMap.get(appointment.patientId) ?? 'Paciente não encontrado';

                  return (
                    <tr key={appointment.id}>
                      <td>
                        <strong>{doctorName}</strong>
                        <small>{appointment.doctorId}</small>
                      </td>
                      <td>
                        <strong>{patientName}</strong>
                        <small>{appointment.patientId}</small>
                      </td>
                      <td>{new Date(appointment.date).toLocaleString('pt-BR')}</td>
                      <td>
                        <span className={`badge badge--${appointment.status.toLowerCase()}`}>
                          {appointment.status}
                        </span>
                      </td>
                      <td>
                        <button
                          type="button"
                          className="button button--ghost"
                          disabled={submitting || appointment.status === 'CANCELLED'}
                          onClick={() => void handleCancelAppointment(appointment.id)}
                        >
                          Cancelar
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </SectionCard>
    </main>
  );
}
