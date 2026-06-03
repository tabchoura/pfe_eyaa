import { Leave } from '../leaves/leave.model';
import { Task } from '../tasks/task.model';
import { BonusSanction } from '../bonuses/bonus.model';
import { EmployeeProfile } from '../employees/employee.model';

interface NotificationItem {
  type: 'leave' | 'task' | 'bonus';
  message: string;
  count: number;
  link: string;
}

export const notificationService = {
  async getForUser(userId: string, role: string): Promise<{ items: NotificationItem[]; total: number }> {
    const now = new Date();

    if (role === 'admin') {
      const [pendingLeaves, overdueTasks] = await Promise.all([
        Leave.countDocuments({ status: 'pending' }),
        Task.countDocuments({ status: { $nin: ['done', 'cancelled'] }, dueDate: { $lt: now } }),
      ]);

      const items: NotificationItem[] = [];
      if (pendingLeaves > 0) items.push({ type: 'leave', message: `${pendingLeaves} leave request${pendingLeaves > 1 ? 's' : ''} pending approval`, count: pendingLeaves, link: '/leaves' });
      if (overdueTasks > 0) items.push({ type: 'task', message: `${overdueTasks} overdue task${overdueTasks > 1 ? 's' : ''}`, count: overdueTasks, link: '/tasks' });

      return { items, total: items.reduce((s, i) => s + i.count, 0) };
    }

    if (role === 'manager') {
      const [pendingLeaves, overdueTasks] = await Promise.all([
        Leave.countDocuments({ status: 'pending' }),
        Task.countDocuments({ status: { $nin: ['done', 'cancelled'] }, dueDate: { $lt: now } }),
      ]);

      const items: NotificationItem[] = [];
      if (pendingLeaves > 0) items.push({ type: 'leave', message: `${pendingLeaves} leave request${pendingLeaves > 1 ? 's' : ''} awaiting review`, count: pendingLeaves, link: '/leaves' });
      if (overdueTasks > 0) items.push({ type: 'task', message: `${overdueTasks} overdue task${overdueTasks > 1 ? 's' : ''} in team`, count: overdueTasks, link: '/tasks' });

      return { items, total: items.reduce((s, i) => s + i.count, 0) };
    }

    if (role === 'employee') {
      const profile = await EmployeeProfile.findOne({ userId }).select('_id');
      const unacknowledged = profile
        ? await BonusSanction.countDocuments({ employeeId: profile._id, isAcknowledged: false })
        : 0;

      const items: NotificationItem[] = [];
      if (unacknowledged > 0) items.push({ type: 'bonus', message: `${unacknowledged} unacknowledged bonus/sanction record${unacknowledged > 1 ? 's' : ''}`, count: unacknowledged, link: '/bonuses' });

      return { items, total: unacknowledged };
    }

    return { items: [], total: 0 };
  },
};
