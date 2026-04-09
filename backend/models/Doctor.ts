import mongoose, { Schema, Document } from 'mongoose';

export interface IDoctor extends Document {
  userId: mongoose.Types.ObjectId;
  name: string;
  specialties: mongoose.Types.ObjectId[];
  appointments: mongoose.Types.ObjectId[];
  createdAt: Date;
  updatedAt: Date;
}

const DoctorSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  name: { type: String, required: true },
  specialties: [{ type: Schema.Types.ObjectId, ref: 'Specialty' }],
  appointments: [{ type: Schema.Types.ObjectId, ref: 'Appointment' }]
}, { timestamps: true });

export default mongoose.model<IDoctor>('Doctor', DoctorSchema);