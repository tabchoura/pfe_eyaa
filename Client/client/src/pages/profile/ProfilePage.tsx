import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Card, { CardHeader } from '@/components/ui/Card';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import Badge, { statusBadge } from '@/components/ui/Badge';
import Spinner from '@/components/ui/Spinner';
import { useMe, useUpdateProfile, useChangePassword } from '@/hooks/useAuth';
import { formatDate } from '@/utils/formatDate';

// ─── Zod schemas ────────────────────────────────────────────────────────────

const profileSchema = z.object({
  firstName: z.string().min(1, 'Required').max(50),
  lastName: z.string().min(1, 'Required').max(50),
  phone: z.string().optional(),
  gender: z.enum(['male', 'female', 'other', '']).optional(),
});

const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Required'),
    newPassword: z.string().min(8, 'Minimum 8 characters'),
    confirmPassword: z.string().min(1, 'Required'),
  })
  .superRefine((val, ctx) => {
    if (val.newPassword !== val.confirmPassword) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Passwords do not match',
        path: ['confirmPassword'],
      });
    }
  });

type ProfileFormValues = z.infer<typeof profileSchema>;
type PasswordFormValues = z.infer<typeof passwordSchema>;

// ─── Component ──────────────────────────────────────────────────────────────

export default function ProfilePage() {
  const { data: meData, isLoading } = useMe();
  const updateProfile = useUpdateProfile();
  const changePassword = useChangePassword();
  const [editing, setEditing] = useState(false);

  const profileForm = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
  });

  const passwordForm = useForm<PasswordFormValues>({
    resolver: zodResolver(passwordSchema),
  });

  // ── Handlers ──────────────────────────────────────────────────────────────

  const handleEdit = () => {
    profileForm.reset({
      firstName: meData?.profile?.firstName ?? '',
      lastName: meData?.profile?.lastName ?? '',
      phone: meData?.profile?.phone ?? '',
      gender: (meData?.profile?.gender ?? '') as ProfileFormValues['gender'],
    });
    setEditing(true);
  };

  const onProfileSubmit = (values: ProfileFormValues) => {
    const payload: Record<string, unknown> = { ...values };
    if (!values.gender) delete payload.gender;
    updateProfile.mutate(payload, { onSuccess: () => setEditing(false) });
  };

  const onPasswordSubmit = (values: PasswordFormValues) => {
    changePassword.mutate(
      { currentPassword: values.currentPassword, newPassword: values.newPassword },
      { onSuccess: () => passwordForm.reset() }
    );
  };

  // ── Loading state ─────────────────────────────────────────────────────────

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Spinner size="lg" />
      </div>
    );
  }

  const { user, profile } = meData ?? {};

  const fullName = profile
    ? `${profile.firstName} ${profile.lastName}`
    : user?.email ?? '—';

  const roleBadgeVariant =
    user?.role === 'admin' ? 'red' : user?.role === 'manager' ? 'purple' : 'blue';

  return (
    <div className="max-w-5xl mx-auto space-y-6 p-6">
      {/* ── Page header ─────────────────────────────────────────────────── */}
      <div className="flex flex-wrap items-start gap-3">
        <div className="flex-1 min-w-0">
          <h1 className="text-xl font-bold text-gray-900 dark:text-slate-100">{fullName}</h1>
          <p className="text-sm text-gray-500 dark:text-slate-400">{user?.email}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2 mt-0.5">
          {profile?.employeeCode && (
            <span className="font-mono text-xs bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-slate-300 px-2 py-1 rounded">
              {profile.employeeCode}
            </span>
          )}
          {user?.role && (
            <Badge variant={roleBadgeVariant} className="capitalize">
              {user.role}
            </Badge>
          )}
          {profile?.employmentStatus && (
            <Badge variant={statusBadge(profile.employmentStatus)} className="capitalize">
              {profile.employmentStatus.replace('_', ' ')}
            </Badge>
          )}
        </div>
      </div>

      {/* ── Two-column grid ─────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* ── Left column (span 2) ──────────────────────────────────────── */}
        <div className="lg:col-span-2 space-y-6">
          {/* Personal Information card */}
          <Card>
            <CardHeader title="Personal Information" />

            {!editing ? (
              /* ── Read-only view ─────────────────────────────────────── */
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-gray-400 dark:text-slate-500 mb-0.5">Employee Code</p>
                    <p className="font-medium text-gray-800 dark:text-slate-200 font-mono text-sm">
                      {profile?.employeeCode ?? '—'}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400 dark:text-slate-500 mb-0.5">Email</p>
                    <p className="font-medium text-gray-800 dark:text-slate-200 text-sm">
                      {user?.email ?? '—'}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400 dark:text-slate-500 mb-0.5">Hire Date</p>
                    <p className="font-medium text-gray-800 dark:text-slate-200 text-sm">
                      {profile?.hireDate ? formatDate(profile.hireDate) : '—'}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400 dark:text-slate-500 mb-0.5">Date of Birth</p>
                    <p className="font-medium text-gray-800 dark:text-slate-200 text-sm">
                      {profile?.dateOfBirth ? formatDate(profile.dateOfBirth) : '—'}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-gray-400 dark:text-slate-500 mb-0.5">Phone</p>
                    <p className="font-medium text-gray-800 dark:text-slate-200 text-sm">
                      {profile?.phone || '—'}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400 dark:text-slate-500 mb-0.5">Gender</p>
                    <p className="font-medium text-gray-800 dark:text-slate-200 text-sm capitalize">
                      {profile?.gender || '—'}
                    </p>
                  </div>
                </div>

                <div className="flex justify-end">
                  <Button variant="secondary" size="sm" onClick={handleEdit}>
                    Edit Profile
                  </Button>
                </div>
              </div>
            ) : (
              /* ── Edit form ──────────────────────────────────────────── */
              <form onSubmit={profileForm.handleSubmit(onProfileSubmit)} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <Input
                    label="First Name"
                    {...profileForm.register('firstName')}
                    error={profileForm.formState.errors.firstName?.message}
                  />
                  <Input
                    label="Last Name"
                    {...profileForm.register('lastName')}
                    error={profileForm.formState.errors.lastName?.message}
                  />
                </div>

                <Input
                  label="Phone"
                  {...profileForm.register('phone')}
                  error={profileForm.formState.errors.phone?.message}
                />

                <div className="flex flex-col gap-1.5">
                  <label className="text-sm font-medium text-gray-700 dark:text-slate-300">Gender</label>
                  <select
                    {...profileForm.register('gender')}
                    className="w-full px-3 py-2 text-sm border rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-slate-100 border-gray-300 dark:border-slate-600 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  >
                    <option value="">— Select gender —</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                  {profileForm.formState.errors.gender && (
                    <p className="text-xs text-red-500">{profileForm.formState.errors.gender.message}</p>
                  )}
                </div>

                <div className="flex justify-end gap-2">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => setEditing(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    variant="primary"
                    size="sm"
                    loading={updateProfile.isPending}
                  >
                    Save
                  </Button>
                </div>
              </form>
            )}
          </Card>

          {/* Change Password card */}
          <Card>
            <CardHeader title="Change Password" />
            <form onSubmit={passwordForm.handleSubmit(onPasswordSubmit)} className="space-y-4">
              <Input
                label="Current Password"
                type="password"
                {...passwordForm.register('currentPassword')}
                error={passwordForm.formState.errors.currentPassword?.message}
              />
              <Input
                label="New Password"
                type="password"
                {...passwordForm.register('newPassword')}
                error={passwordForm.formState.errors.newPassword?.message}
              />
              <Input
                label="Confirm New Password"
                type="password"
                {...passwordForm.register('confirmPassword')}
                error={passwordForm.formState.errors.confirmPassword?.message}
              />
              <Button
                type="submit"
                variant="primary"
                className="w-full"
                loading={changePassword.isPending}
              >
                Update Password
              </Button>
            </form>
          </Card>
        </div>

        {/* ── Right column ─────────────────────────────────────────────── */}
        <div className="space-y-6">
          {/* Employment Details card */}
          <Card>
            <CardHeader title="Employment Details" />
            <div className="space-y-3">
              <div>
                <p className="text-xs text-gray-400 dark:text-slate-500 mb-0.5">Department</p>
                <p className="font-medium text-gray-800 dark:text-slate-200 text-sm">
                  {profile?.department ?? '—'}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-400 dark:text-slate-500 mb-0.5">Position</p>
                <p className="font-medium text-gray-800 dark:text-slate-200 text-sm">
                  {profile?.position ?? '—'}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-400 dark:text-slate-500 mb-0.5">Employment Status</p>
                {profile?.employmentStatus ? (
                  <Badge variant={statusBadge(profile.employmentStatus)} className="capitalize">
                    {profile.employmentStatus.replace('_', ' ')}
                  </Badge>
                ) : (
                  <p className="font-medium text-gray-800 dark:text-slate-200 text-sm">—</p>
                )}
              </div>
              <div>
                <p className="text-xs text-gray-400 dark:text-slate-500 mb-0.5">Manager</p>
                <p className="font-medium text-gray-800 dark:text-slate-200 text-sm">
                  {profile?.managerId?.email ?? '—'}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-400 dark:text-slate-500 mb-0.5">Monthly Salary</p>
                <p className="font-medium text-gray-800 dark:text-slate-200 text-sm">
                  {profile?.salary != null
                    ? `$${profile.salary.toLocaleString()}`
                    : '—'}
                </p>
              </div>

              <div className="pt-2 border-t border-gray-100 dark:border-slate-700 space-y-3">
                <p className="text-xs font-semibold text-gray-400 dark:text-slate-500 uppercase tracking-wide">
                  Leave Balances
                </p>
                <div>
                  <p className="text-xs text-gray-400 dark:text-slate-500 mb-0.5">Annual Leave Balance</p>
                  <p className="font-medium text-gray-800 dark:text-slate-200 text-sm">
                    {profile?.annualLeaveBalance != null ? `${profile.annualLeaveBalance} days` : '—'}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-400 dark:text-slate-500 mb-0.5">Sick Leave Balance</p>
                  <p className="font-medium text-gray-800 dark:text-slate-200 text-sm">
                    {profile?.sickLeaveBalance != null ? `${profile.sickLeaveBalance} days` : '—'}
                  </p>
                </div>
              </div>
            </div>
          </Card>

          {/* Skills card — only render if skills exist */}
          {profile?.skills && profile.skills.length > 0 && (
            <Card>
              <CardHeader title="Skills" />
              <div className="flex flex-wrap gap-2">
                {profile.skills.map((skill) => (
                  <Badge key={skill} variant="indigo">
                    {skill}
                  </Badge>
                ))}
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
