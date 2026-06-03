import mongoose, { Document, Schema } from 'mongoose';

export type EmploymentStatus = 'active' | 'on_leave' | 'terminated' | 'probation';
export type Gender = 'male' | 'female' | 'other';

export interface IEmployeeProfile extends Document {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  managerId?: mongoose.Types.ObjectId;
  employeeCode: string;
  firstName: string;
  lastName: string;
  gender?: Gender;
  dateOfBirth?: Date;
  phone?: string;
  avatarUrl?: string;
  department: string;
  position: string;
  hireDate: Date;
  employmentStatus: EmploymentStatus;
  salary: number;
  annualLeaveBalance: number;
  sickLeaveBalance: number;
  skills: string[];
  createdAt: Date;
  updatedAt: Date;
}

const EmployeeProfileSchema = new Schema<IEmployeeProfile>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true, index: true },
    managerId: { type: Schema.Types.ObjectId, ref: 'User', index: true },
    employeeCode: { type: String, required: true, unique: true, index: true },
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    gender: { type: String, enum: ['male', 'female', 'other'] },
    dateOfBirth: { type: Date },
    phone: { type: String, trim: true },
    avatarUrl: { type: String },
    department: { type: String, required: true, index: true },
    position: { type: String, required: true },
    hireDate: { type: Date, required: true },
    employmentStatus: {
      type: String,
      enum: ['active', 'on_leave', 'terminated', 'probation'],
      default: 'active',
      index: true,
    },
    salary: { type: Number, required: true, min: 0 },
    annualLeaveBalance: { type: Number, default: 21 },
    sickLeaveBalance: { type: Number, default: 10 },
    skills: [{ type: String, trim: true }],
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

EmployeeProfileSchema.virtual('fullName').get(function () {
  return `${this.firstName} ${this.lastName}`;
});

EmployeeProfileSchema.index({ managerId: 1, department: 1 });

export const EmployeeProfile = mongoose.model<IEmployeeProfile>('EmployeeProfile', EmployeeProfileSchema);
