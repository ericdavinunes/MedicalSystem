import mongoose, { Schema, Document } from 'mongoose';

export interface ISpecialty extends Document {
  name: string;
  createdAt: Date;
}

const SpecialtySchema = new Schema({
  name: { type: String, required: true, unique: true, uppercase: true }
}, { timestamps: true });

export default mongoose.model<ISpecialty>('Specialty', SpecialtySchema);