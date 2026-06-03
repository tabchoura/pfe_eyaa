import mongoose from 'mongoose';
import Groq from 'groq-sdk';
import { EmployeeProfile } from '../employees/employee.model';
import { Attendance } from '../attendance/attendance.model';
import { Task } from '../tasks/task.model';
import { KPI } from '../kpis/kpi.model';
import { Leave } from '../leaves/leave.model';
import { BonusSanction } from '../bonuses/bonus.model';
import { Feedback } from '../feedback/feedback.model';
import { ApiError } from '../../utils/ApiError';
import { startOfDay } from '../../utils/dateUtils';
import { env } from '../../config/env';

export const analyticsService = {
  async getDashboard() {
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const todayStart = startOfDay(now);
    const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);

    const [
      totalEmployees,
      activeEmployees,
      byDepartment,
      attendanceToday,
      taskStats,
      kpiStats,
      pendingLeaves,
      kpiGradeDistribution,
      monthlyKpiTrend,
      orgTopPerformers,
      leaveStats,
    ] = await Promise.all([
      EmployeeProfile.countDocuments(),
      EmployeeProfile.countDocuments({ employmentStatus: 'active' }),
      EmployeeProfile.aggregate([
        { $group: { _id: '$department', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      Attendance.aggregate([
        { $match: { date: { $gte: todayStart } } },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      Task.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      KPI.aggregate([
        { $match: { isFinalized: true, periodStart: { $gte: monthStart } } },
        { $group: { _id: null, avgScore: { $avg: '$totalScore' }, count: { $sum: 1 } } },
      ]),
      Leave.countDocuments({ status: 'pending' }),
      KPI.aggregate([
        { $match: { isFinalized: true } },
        { $group: { _id: '$grade', count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ]),
      KPI.aggregate([
        { $match: { isFinalized: true, periodStart: { $gte: sixMonthsAgo } } },
        {
          $group: {
            _id: { year: { $year: '$periodStart' }, month: { $month: '$periodStart' } },
            avgScore: { $avg: '$totalScore' },
            count: { $sum: 1 },
          },
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } },
      ]),
      KPI.aggregate([
        { $match: { isFinalized: true } },
        { $sort: { periodStart: -1 } },
        { $group: { _id: '$employeeId', latestScore: { $first: '$totalScore' }, grade: { $first: '$grade' } } },
        { $sort: { latestScore: -1 } },
        { $limit: 10 },
        {
          $lookup: {
            from: 'employeeprofiles',
            localField: '_id',
            foreignField: '_id',
            as: 'employee',
          },
        },
        { $unwind: { path: '$employee', preserveNullAndEmptyArrays: true } },
        {
          $project: {
            _id: 1,
            latestScore: 1,
            grade: 1,
            name: { $concat: ['$employee.firstName', ' ', '$employee.lastName'] },
            employeeCode: '$employee.employeeCode',
            department: '$employee.department',
          },
        },
      ]),
      Leave.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
    ]);

    return {
      overview: { totalEmployees, activeEmployees, pendingLeaves },
      byDepartment,
      attendance: attendanceToday,
      tasks: taskStats,
      kpi: kpiStats[0] ?? { avgScore: 0, count: 0 },
      kpiGradeDistribution,
      monthlyKpiTrend,
      orgTopPerformers,
      leaveStats,
    };
  },

  async getTeamAnalytics(managerId: string) {
    const team = await EmployeeProfile.find({
      managerId: new mongoose.Types.ObjectId(managerId),
    }).select('_id');
    const teamIds = team.map((e) => e._id);
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);

    const [
      taskStats,
      attendanceStats,
      kpiScores,
      topPerformers,
      teamKpiSummary,
      kpiGradeDistribution,
      teamKpiTrend,
      feedbackSentiment,
    ] = await Promise.all([
      Task.aggregate([
        { $match: { assignedTo: { $in: teamIds } } },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      Attendance.aggregate([
        { $match: { employeeId: { $in: teamIds }, date: { $gte: monthStart } } },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      KPI.find({ employeeId: { $in: teamIds }, isFinalized: true })
        .populate('employeeId', 'firstName lastName employeeCode')
        .select('employeeId totalScore grade periodStart')
        .sort({ periodStart: -1 })
        .limit(teamIds.length * 2),
      KPI.aggregate([
        { $match: { employeeId: { $in: teamIds }, isFinalized: true } },
        { $sort: { periodStart: -1 } },
        { $group: { _id: '$employeeId', latestScore: { $first: '$totalScore' }, grade: { $first: '$grade' } } },
        { $sort: { latestScore: -1 } },
        { $limit: 5 },
        {
          $lookup: {
            from: 'employeeprofiles',
            localField: '_id',
            foreignField: '_id',
            as: 'employee',
          },
        },
        { $unwind: { path: '$employee', preserveNullAndEmptyArrays: true } },
        {
          $project: {
            _id: 1,
            latestScore: 1,
            grade: 1,
            name: { $concat: ['$employee.firstName', ' ', '$employee.lastName'] },
            employeeCode: '$employee.employeeCode',
            department: '$employee.department',
          },
        },
      ]),
      KPI.aggregate([
        { $match: { employeeId: { $in: teamIds }, isFinalized: true } },
        { $group: { _id: null, avgScore: { $avg: '$totalScore' }, count: { $sum: 1 } } },
      ]),
      KPI.aggregate([
        { $match: { employeeId: { $in: teamIds }, isFinalized: true } },
        { $group: { _id: '$grade', count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ]),
      KPI.aggregate([
        { $match: { employeeId: { $in: teamIds }, isFinalized: true, periodStart: { $gte: sixMonthsAgo } } },
        {
          $group: {
            _id: { year: { $year: '$periodStart' }, month: { $month: '$periodStart' } },
            avgScore: { $avg: '$totalScore' },
            count: { $sum: 1 },
          },
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } },
      ]),
      Feedback.aggregate([
        { $match: { toEmployeeId: { $in: teamIds } } },
        { $group: { _id: '$sentiment', count: { $sum: 1 } } },
      ]),
    ]);

    return {
      teamSize: teamIds.length,
      taskStats,
      attendanceStats,
      kpiScores,
      topPerformers,
      teamKpiSummary: teamKpiSummary[0] ?? { avgScore: 0, count: 0 },
      kpiGradeDistribution,
      teamKpiTrend,
      feedbackSentiment,
    };
  },

  async getEmployeeAnalytics(identifier: string) {
    let profile = await EmployeeProfile.findById(identifier).catch(() => null);
    if (!profile) {
      profile = await EmployeeProfile.findOne({ userId: identifier });
    }
    if (!profile) throw new ApiError(404, 'Employee profile not found');

    const id = profile._id;
    const now = new Date();
    const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);
    const yearStart = new Date(now.getFullYear(), 0, 1);

    const [
      attendanceHistory,
      taskStats,
      kpiHistory,
      bonusHistory,
      feedbackSentiment,
      leaveStats,
      deptEmployees,
    ] = await Promise.all([
      Attendance.aggregate([
        { $match: { employeeId: id, date: { $gte: sixMonthsAgo } } },
        {
          $group: {
            _id: { year: { $year: '$date' }, month: { $month: '$date' } },
            totalDays: { $sum: 1 },
            presentDays: { $sum: { $cond: [{ $in: ['$status', ['present', 'remote']] }, 1, 0] } },
            lateDays: { $sum: { $cond: [{ $eq: ['$status', 'late'] }, 1, 0] } },
            totalHours: { $sum: { $ifNull: ['$workHours', 0] } },
            overtimeHours: { $sum: { $ifNull: ['$overtimeHours', 0] } },
          },
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } },
      ]),
      Task.aggregate([
        { $match: { assignedTo: id } },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      KPI.find({ employeeId: id, isFinalized: true })
        .select('totalScore grade period periodStart periodEnd metrics')
        .sort({ periodStart: -1 })
        .limit(12),
      BonusSanction.find({ employeeId: id })
        .select('type reason amount deductionAmount description effectiveDate isAcknowledged')
        .sort({ effectiveDate: -1 })
        .limit(10),
      Feedback.aggregate([
        { $match: { toEmployeeId: id } },
        { $group: { _id: '$sentiment', count: { $sum: 1 } } },
      ]),
      Leave.aggregate([
        { $match: { employeeId: id, createdAt: { $gte: yearStart } } },
        { $group: { _id: '$status', count: { $sum: 1 }, totalDays: { $sum: '$totalDays' } } },
      ]),
      EmployeeProfile.find({ department: profile.department }).select('_id'),
    ]);

    const totalAttendanceDays = attendanceHistory.reduce((s: number, m: { totalDays: number }) => s + m.totalDays, 0);
    const totalPresentDays = attendanceHistory.reduce((s: number, m: { presentDays: number }) => s + m.presentDays, 0);
    const attendanceRate = totalAttendanceDays > 0
      ? Math.round((totalPresentDays / totalAttendanceDays) * 100)
      : 0;

    const totalTasks = taskStats.reduce((s: number, t: { count: number }) => s + t.count, 0);
    const doneTasks = (taskStats.find((t: { _id: string }) => t._id === 'done') as { count: number } | undefined)?.count ?? 0;
    const taskCompletionRate = totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0;

    const avgKpiScore = kpiHistory.length > 0
      ? Math.round(kpiHistory.reduce((s, k) => s + k.totalScore, 0) / kpiHistory.length)
      : 0;

    const compositeScore = Math.round(0.5 * avgKpiScore + 0.3 * attendanceRate + 0.2 * taskCompletionRate);

    // Department ranking by latest finalized KPI score
    const deptIds = (deptEmployees as { _id: mongoose.Types.ObjectId }[]).map((e) => e._id);
    const deptScores = await KPI.aggregate([
      { $match: { employeeId: { $in: deptIds }, isFinalized: true } },
      { $sort: { periodStart: -1 } },
      { $group: { _id: '$employeeId', latestScore: { $first: '$totalScore' } } },
      { $sort: { latestScore: -1 } },
    ]);
    const myRankIdx = deptScores.findIndex(
      (r: { _id: mongoose.Types.ObjectId }) => r._id.toString() === id.toString()
    );
    const deptRank = {
      rank: myRankIdx >= 0 ? myRankIdx + 1 : null,
      total: deptScores.length,
    };

    return {
      attendanceHistory,
      taskStats,
      kpiHistory,
      bonusHistory,
      performanceSummary: { attendanceRate, taskCompletionRate, avgKpiScore, compositeScore },
      feedbackSentiment,
      leaveStats,
      deptRank,
      profile: {
        department: profile.department,
        annualLeaveBalance: profile.annualLeaveBalance,
        sickLeaveBalance: profile.sickLeaveBalance,
      },
    };
  },

  async getAISummary(employeeId: string) {
    if (!env.GROQ_API_KEY || env.GROQ_API_KEY === 'your_groq_api_key_here') {
      throw new ApiError(503, 'AI summary is not configured. Please set GROQ_API_KEY in the server environment.');
    }

    const profile = await EmployeeProfile.findById(employeeId);
    if (!profile) throw new ApiError(404, 'Employee not found');

    const id = profile._id;
    const sixMonthsAgo = new Date(Date.now() - 180 * 24 * 60 * 60 * 1000);

    const [kpiHistory, taskStats, attendanceStats, bonusHistory] = await Promise.all([
      KPI.find({ employeeId: id, isFinalized: true })
        .select('totalScore grade period periodStart metrics')
        .sort({ periodStart: -1 })
        .limit(5),
      Task.aggregate([
        { $match: { assignedTo: id } },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      Attendance.aggregate([
        { $match: { employeeId: id, date: { $gte: sixMonthsAgo } } },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      BonusSanction.find({ employeeId: id })
        .select('type reason amount deductionAmount')
        .sort({ effectiveDate: -1 })
        .limit(5),
    ]);

    const totalAttendance = attendanceStats.reduce((s: number, a: { count: number }) => s + a.count, 0);
    const presentDays = attendanceStats
      .filter((a: { _id: string }) => ['present', 'remote'].includes(a._id))
      .reduce((s: number, a: { count: number }) => s + a.count, 0);
    const attendanceRate = totalAttendance > 0 ? Math.round((presentDays / totalAttendance) * 100) : 0;

    const totalTasks = taskStats.reduce((s: number, t: { count: number }) => s + t.count, 0);
    const doneTasks = (taskStats.find((t: { _id: string }) => t._id === 'done') as { count: number } | undefined)?.count ?? 0;
    const taskCompletionRate = totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0;

    const avgKpi = kpiHistory.length > 0
      ? (kpiHistory.reduce((s, k) => s + k.totalScore, 0) / kpiHistory.length).toFixed(1)
      : null;

    const latestKpi = kpiHistory[0];
    const metricsText = latestKpi?.metrics?.length
      ? latestKpi.metrics.map((m: { name: string; actual: number; target: number }) =>
          `    • ${m.name}: ${m.actual}/${m.target} (${Math.round((m.actual / m.target) * 100)}%)`
        ).join('\n')
      : '    No metrics available';

    const kpiText = kpiHistory.length
      ? kpiHistory.map((k) => `    • ${k.period} — Score: ${k.totalScore.toFixed(1)}, Grade: ${k.grade}`).join('\n')
      : '    No KPI reviews yet';

    const bonusText = bonusHistory.length
      ? bonusHistory.map((b) =>
          `    • ${b.type.toUpperCase()}: ${b.reason}${b.type === 'bonus' ? ` (+$${b.amount ?? 0})` : ` (-$${b.deductionAmount ?? 0})`}`
        ).join('\n')
      : '    None on record';

    const dataPrompt = `
Employee: ${profile.firstName} ${profile.lastName}
Department: ${profile.department} | Position: ${profile.position} | Status: ${profile.employmentStatus}

Performance Summary:
  • Attendance Rate (6 months): ${attendanceRate}%
  • Task Completion Rate: ${taskCompletionRate}% (${doneTasks} done out of ${totalTasks} total)
  • Average KPI Score: ${avgKpi ?? 'No data'}/100

KPI History (latest first):
${kpiText}

Latest KPI Metrics Breakdown:
${metricsText}

Bonuses & Sanctions (last 5):
${bonusText}
`.trim();

    const groqClient = new Groq({ apiKey: env.GROQ_API_KEY });

    const completion = await groqClient.chat.completions.create({
      model: 'llama-3.1-8b-instant',
      messages: [
        {
          role: 'system',
          content:
            'You are an experienced HR analytics assistant. Write a concise, professional performance summary for a manager reviewing an employee. Structure it with exactly these four sections:\n\n**Overall Assessment** — 2-3 sentences.\n**Key Strengths** — 2-3 bullet points.\n**Areas for Improvement** — 1-2 bullet points.\n**Recommendation** — 1 actionable sentence.\n\nBe objective, constructive, and data-driven. Keep the total under 220 words.',
        },
        {
          role: 'user',
          content: `Generate a performance summary based on this data:\n\n${dataPrompt}`,
        },
      ],
      max_tokens: 500,
      temperature: 0.4,
    });

    const summary = completion.choices[0]?.message?.content ?? 'Unable to generate summary.';
    return { summary };
  },
};
