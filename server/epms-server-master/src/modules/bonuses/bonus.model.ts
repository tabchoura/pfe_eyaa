import mongoose, { Document, Schema } from 'mongoose';

export type BonusSanctionType = 'bonus' | 'sanction';
export type BonusSanctionReason =
  | 'performance'
  | 'attendance'
  | 'behaviour'
  | 'project_completion'
  | 'policy_violation'
  | 'other';

export interface IBonusSanction extends Document {
  employeeId: mongoose.Types.ObjectId;
  issuedBy: mongoose.Types.ObjectId;
  linkedKpiId?: mongoose.Types.ObjectId;
  type: BonusSanctionType;
  reason: BonusSanctionReason;
  amount?: number;
  deductionAmount?: number;
  description: string;
  effectiveDate: Date;
  isAcknowledged: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const BonusSanctionSchema = new Schema<IBonusSanction>(
  {
    employeeId: { type: Schema.Types.ObjectId, ref: 'EmployeeProfile', required: true, index: true },
    issuedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    linkedKpiId: { type: Schema.Types.ObjectId, ref: 'KPI' },
    type: { type: String, enum: ['bonus', 'sanction'], required: true, index: true },
    reason: {
      type: String,
      enum: ['performance', 'attendance', 'behaviour', 'project_completion', 'policy_violation', 'other'],
      required: true,
    },
    amount: { type: Number, min: 0 },
    deductionAmount: { type: Number, min: 0 },
    description: { type: String, required: true },
    effectiveDate: { type: Date, required: true },
    isAcknowledged: { type: Boolean, default: false },
  },
  { timestamps: true }
);

BonusSanctionSchema.index({ employeeId: 1, type: 1, effectiveDate: -1 });

export const BonusSanction = mongoose.model<IBonusSanction>('BonusSanction', BonusSanctionSchema);
