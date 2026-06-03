import mongoose, { Document, Schema } from 'mongoose';

export type KPIPeriod = 'monthly' | 'quarterly' | 'annual';
export type KPIGrade = 'A' | 'B' | 'C' | 'D' | 'F';

export interface IKPIMetric {
  name: string;
  target: number;
  actual: number;
  weight: number;
  score: number;
}

export interface IKPI extends Document {
  employeeId: mongoose.Types.ObjectId;
  reviewerId: mongoose.Types.ObjectId;
  period: KPIPeriod;
  periodStart: Date;
  periodEnd: Date;
  metrics: IKPIMetric[];
  totalScore: number;
  grade: KPIGrade;
  managerComment?: string;
  isFinalized: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const KPIMetricSchema = new Schema<IKPIMetric>(
  {
    name: { type: String, required: true },
    target: { type: Number, required: true },
    actual: { type: Number, required: true },
    weight: { type: Number, required: true },
    score: { type: Number, required: true },
  },
  { _id: false }
);

const KPISchema = new Schema<IKPI>(
  {
    employeeId: { type: Schema.Types.ObjectId, ref: 'EmployeeProfile', required: true, index: true },
    reviewerId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    period: { type: String, enum: ['monthly', 'quarterly', 'annual'], required: true },
    periodStart: { type: Date, required: true },
    periodEnd: { type: Date, required: true },
    metrics: { type: [KPIMetricSchema], default: [] },
    totalScore: { type: Number, min: 0, max: 150, default: 0 },
    grade: { type: String, enum: ['A', 'B', 'C', 'D', 'F'] },
    managerComment: { type: String },
    isFinalized: { type: Boolean, default: false },
  },
  { timestamps: true }
);

KPISchema.index({ employeeId: 1, periodStart: 1, period: 1 }, { unique: true });

KPISchema.pre('save', function (next) {
  const s = this.totalScore;
  if (s >= 90) this.grade = 'A';
  else if (s >= 75) this.grade = 'B';
  else if (s >= 60) this.grade = 'C';
  else if (s >= 45) this.grade = 'D';
  else this.grade = 'F';
  next();
});

export const KPI = mongoose.model<IKPI>('KPI', KPISchema);
