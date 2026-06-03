import mongoose, { Document, Schema } from 'mongoose';

export type FeedbackType = 'performance' | 'behaviour' | 'technical' | 'general';
export type SentimentTag = 'positive' | 'neutral' | 'needs_improvement';

export interface IFeedback extends Document {
  fromUserId: mongoose.Types.ObjectId;
  toEmployeeId: mongoose.Types.ObjectId;
  type: FeedbackType;
  sentiment: SentimentTag;
  message: string;
  isPrivate: boolean;
  linkedKpiId?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const FeedbackSchema = new Schema<IFeedback>(
  {
    fromUserId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    toEmployeeId: { type: Schema.Types.ObjectId, ref: 'EmployeeProfile', required: true, index: true },
    type: { type: String, enum: ['performance', 'behaviour', 'technical', 'general'], required: true },
    sentiment: { type: String, enum: ['positive', 'neutral', 'needs_improvement'], required: true },
    message: { type: String, required: true, trim: true },
    isPrivate: { type: Boolean, default: false },
    linkedKpiId: { type: Schema.Types.ObjectId, ref: 'KPI' },
  },
  { timestamps: true }
);

FeedbackSchema.index({ toEmployeeId: 1, createdAt: -1 });

export const Feedback = mongoose.model<IFeedback>('Feedback', FeedbackSchema);
