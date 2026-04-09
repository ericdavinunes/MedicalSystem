import express from "express";
import cors from "cors";
import { ApolloServer } from '@apollo/server';
import { expressMiddleware } from '@apollo/server/express4';
import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { gql } from 'graphql-tag';
import dotenv from 'dotenv';

import User from './models/User';
import Doctor from './models/Doctor';
import Patient from './models/Patient';
import Specialty from './models/Specialty';
import MedicalRecord from './models/MedicalRecord';
import Appointment from './models/Appointment';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 4000;
const JWT_SECRET = process.env.JWT_SECRET || 'seu_segredo';

mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/medical_db')
  .then(() => console.log('✅ MongoDB Conectado!'))
  .catch((err) => console.error('❌ Erro ao conectar MongoDB:', err));

app.get('/', (_req, res) => {
  res.send('API funcionando 🚀');
});

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    databaseReady: mongoose.connection.readyState === 1
  });
});

const appointmentSchema = z.object({
  doctorId: z.string(),
  patientId: z.string(),
  date: z.string()
});

const authenticateToken = (req: any, res: any, next: any) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) return res.status(401).json({ error: 'Token não fornecido' });

  jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
    if (err) return res.status(403).json({ error: 'Token inválido' });
    req.user = user;
    next();
  });
};

app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    const user: any = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({ error: 'Usuário não encontrado' });
    }

    const valid = await bcrypt.compare(password, user.password);

    if (!valid) {
      return res.status(401).json({ error: 'Senha incorreta' });
    }

    const token = jwt.sign(
      { id: user._id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      token,
      user: {
        id: user._id,
        email: user.email,
        role: user.role
      }
    });
  } catch {
    res.status(500).json({ error: 'Erro no login' });
  }
});

app.get('/api/doctors', authenticateToken, async (_req, res) => {
  try {
    const doctors = await Doctor.find()
      .populate('specialties')
      .sort({ createdAt: -1 });

    res.json(doctors.map((doctor: any) => ({
      id: doctor._id,
      name: doctor.name,
      userId: doctor.userId,
      specialties: (doctor.specialties || []).map((specialty: any) => ({
        id: specialty._id,
        name: specialty.name
      }))
    })));
  } catch {
    res.status(500).json({ error: 'Erro ao buscar médicos' });
  }
});

app.get('/api/patients', authenticateToken, async (_req, res) => {
  try {
    const patients = await Patient.find().sort({ createdAt: -1 });

    res.json(patients.map((patient: any) => ({
      id: patient._id,
      name: patient.name,
      userId: patient.userId,
      medicalRecord: patient.medicalRecord
    })));
  } catch {
    res.status(500).json({ error: 'Erro ao buscar pacientes' });
  }
});

app.get('/api/specialties', authenticateToken, async (_req, res) => {
  try {
    const specialties = await Specialty.find().sort({ name: 1 });

    res.json(specialties.map((specialty: any) => ({
      id: specialty._id,
      name: specialty.name
    })));
  } catch {
    res.status(500).json({ error: 'Erro ao buscar especialidades' });
  }
});

const typeDefs = gql`
  type Query {
    getDoctor(id: ID!): Doctor
    getAppointments: [Appointment]
    getDoctorAppointments(doctorId: ID!): [Appointment]
    getPatientAppointments(patientId: ID!): [Appointment]
  }

  type Mutation {
    createAppointment(doctorId: ID!, patientId: ID!, date: String!): Appointment
    cancelAppointment(id: ID!): Appointment
    registerDoctor(email: String!, password: String!, name: String!, specialtyIds: [ID!]): User
    registerPatient(email: String!, password: String!, name: String!): User
  }

  type Doctor {
    id: ID!
    name: String!
    specialties: [Specialty!]!
    appointments: [Appointment!]!
  }

  type Patient {
    id: ID!
    name: String!
    medicalRecord: MedicalRecord
    appointments: [Appointment!]!
  }

  type Appointment {
    id: ID!
    doctorId: ID!
    patientId: ID!
    date: String!
    status: String!
  }

  type Specialty {
    id: ID!
    name: String!
  }

  type MedicalRecord {
    id: ID!
    history: String
  }

  type User {
    id: ID!
    email: String!
    role: String!
  }
`;

const resolvers = {
  Query: {
    getDoctor: async (_: any, { id }: any) =>
      Doctor.findById(id).populate('specialties').populate('appointments'),

    getAppointments: async () => Appointment.find().sort({ date: -1 }),

    getDoctorAppointments: async (_: any, { doctorId }: any) =>
      Appointment.find({ doctorId }).sort({ date: -1 }),

    getPatientAppointments: async (_: any, { patientId }: any) =>
      Appointment.find({ patientId }).sort({ date: -1 })
  },

  Mutation: {
    createAppointment: async (_: any, { doctorId, patientId, date }: any) => {
      appointmentSchema.parse({ doctorId, patientId, date });

      const existing = await Appointment.findOne({
        doctorId,
        date: new Date(date),
        status: { $ne: 'CANCELLED' }
      });

      if (existing) {
        throw new Error('Horário ocupado');
      }

      const appointment = await Appointment.create({
        doctorId,
        patientId,
        date: new Date(date),
        status: 'SCHEDULED'
      });

      await Promise.all([
        Doctor.findByIdAndUpdate(doctorId, { $addToSet: { appointments: appointment._id } }),
        Patient.findByIdAndUpdate(patientId, { $addToSet: { appointments: appointment._id } })
      ]);

      return appointment;
    },

    cancelAppointment: async (_: any, { id }: any) =>
      Appointment.findByIdAndUpdate(
        id,
        { status: 'CANCELLED' },
        { new: true }
      ),

    registerDoctor: async (_: any, { email, password, name, specialtyIds }: any) => {
      const hashedPassword = await bcrypt.hash(password, 10);

      const user = await User.create({
        email,
        password: hashedPassword,
        role: 'DOCTOR'
      });

      await Doctor.create({
        userId: user._id,
        name,
        specialties: specialtyIds || [],
        appointments: []
      });

      return user;
    },

    registerPatient: async (_: any, { email, password, name }: any) => {
      const hashedPassword = await bcrypt.hash(password, 10);
      const patientId = new mongoose.Types.ObjectId();
      const medicalRecordId = new mongoose.Types.ObjectId();

      const user = await User.create({
        email,
        password: hashedPassword,
        role: 'PATIENT'
      });

      await MedicalRecord.create({
        _id: medicalRecordId,
        patientId,
        history: 'Sem histórico.'
      });

      await Patient.create({
        _id: patientId,
        userId: user._id,
        name,
        medicalRecord: medicalRecordId,
        appointments: []
      });

      return user;
    }
  }
};

const server = new ApolloServer({
  typeDefs,
  resolvers
});

async function startServer() {
  await server.start();

  app.use('/graphql', expressMiddleware(server));

  app.listen(PORT, () => {
    console.log(`🚀 Servidor rodando na porta ${PORT}`);
    console.log(`📡 GraphQL: http://localhost:${PORT}/graphql`);
    console.log(`🔗 REST: http://localhost:${PORT}/api`);
  });
}

startServer();
