import mongoose, { Schema, Document } from 'mongoose';

export interface IPatient extends Document {
  userId: mongoose.Types.ObjectId;
  name: string;
  medicalRecord: mongoose.Types.ObjectId;
  appointments: mongoose.Types.ObjectId[];
  createdAt: Date;
  updatedAt: Date;
}

const PatientSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  name: { type: String, required: true },
  medicalRecord: { type: Schema.Types.ObjectId, ref: 'MedicalRecord', required: true },
  appointments: [{ type: Schema.Types.ObjectId, ref: 'Appointment' }]
}, { timestamps: true });

export default mongoose.model<IPatient>('Patient', PatientSchema);