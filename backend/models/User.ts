import mongoose, { Schema, Document } from 'mongoose';

export interface IUser extends Document {
  email: string;
  password: string;
  role: 'PATIENT' | 'DOCTOR';
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema({
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['PATIENT', 'DOCTOR'], default: 'PATIENT' }
}, { timestamps: true });

export default mongoose.model<IUser>('User', UserSchema);