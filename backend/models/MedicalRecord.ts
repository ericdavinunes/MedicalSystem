import mongoose, { Schema, Document } from 'mongoose';

export interface IMedicalRecord extends Document {
  patientId: mongoose.Types.ObjectId;
  history: string;
  createdAt: Date;
  updatedAt: Date;
}

const MedicalRecordSchema = new Schema({
  patientId: { type: Schema.Types.ObjectId, ref: 'Patient', required: true, unique: true },
  history: { type: String, default: 'Sem histórico.' }
}, { timestamps: true });

export default mongoose.model<IMedicalRecord>('MedicalRecord', MedicalRecordSchema);