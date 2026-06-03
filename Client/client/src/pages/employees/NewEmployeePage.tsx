import { useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, FileText, X, CheckCircle, XCircle, Sparkles } from 'lucide-react';
import { z } from 'zod';
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis,
  PolarRadiusAxis, ResponsiveContainer, Tooltip,
} from 'recharts';
import { useCreateEmployee } from '@/hooks/useEmployees';
import { employeesApi, type CvAnalysisResult } from '@/api/employees.api';
import { getGridColor, getAxisTickStyle } from '@/utils/chartTheme';
import Card, { CardHeader } from '@/components/ui/Card';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import Spinner from '@/components/ui/Spinner';

const schema = z.object({
  email: z.string().email('Valid email required'),
  password: z.string().min(8, 'Minimum 8 characters'),
  role: z.enum(['manager', 'employee']),
  firstName: z.string().min(1, 'Required').max(50),
  lastName: z.string().min(1, 'Required').max(50),
  gender: z.enum(['male', 'female', 'other', '']).optional(),
  dateOfBirth: z.string().optional(),
  phone: z.string().optional(),
  department: z.string().min(1, 'Required'),
  position: z.string().min(1, 'Required'),
  hireDate: z.string().min(1, 'Required'),
  salary: z.coerce.number().min(0, 'Must be 0 or more'),
  annualLeaveBalance: z.coerce.number().min(0).optional(),
  sickLeaveBalance: z.coerce.number().min(0).optional(),
});

type FormValues = z.infer<typeof schema>;

const DEPARTMENTS = ['Engineering', 'HR', 'Finance', 'Sales', 'Marketing', 'Operations'];

const fieldClass =
  'w-full px-3 py-2 text-sm border rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-slate-100 border-gray-300 dark:border-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500';

export default function NewEmployeePage() {
  const navigate = useNavigate();
  const { mutate: createEmployee, isPending } = useCreateEmployee();

  // ── CV state ──────────────────────────────────────────────────────────────
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [cvLoading, setCvLoading] = useState(false);
  const [cvResult, setCvResult] = useState<CvAnalysisResult | null>(null);
  const [cvError, setCvError] = useState<string | null>(null);

  // ── Skills state (populated from CV or entered manually) ──────────────────
  const [skills, setSkills] = useState<string[]>([]);
  const [skillInput, setSkillInput] = useState('');

  // ── Form ──────────────────────────────────────────────────────────────────
  const { register, handleSubmit, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { role: 'employee', salary: 0 },
  });

  // ── Handlers ──────────────────────────────────────────────────────────────

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCvFile(file);
    setCvResult(null);
    setCvError(null);
    setCvLoading(true);
    try {
      const res = await employeesApi.analyzeCv(file);
      const result = res.data.data;
      setCvResult(result);
      if (result.isCv && result.skills.length > 0) {
        setSkills(result.skills.map((s) => s.name));
      }
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setCvError(msg ?? 'Failed to analyze CV. Please try again.');
    } finally {
      setCvLoading(false);
    }
  };

  const clearCv = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCvFile(null);
    setCvResult(null);
    setCvError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const addSkill = () => {
    const s = skillInput.trim();
    if (s && !skills.includes(s)) setSkills((prev) => [...prev, s]);
    setSkillInput('');
  };

  const removeSkill = (s: string) => setSkills((prev) => prev.filter((x) => x !== s));

  const onSubmit = (values: FormValues) => {
    const payload: Record<string, unknown> = { ...values };
    if (!values.gender) delete payload.gender;
    if (!values.dateOfBirth) delete payload.dateOfBirth;
    if (!values.phone) delete payload.phone;
    if (skills.length > 0) payload.skills = skills;
    createEmployee(payload, { onSuccess: () => navigate('/employees') });
  };

  // ── Radar chart data ──────────────────────────────────────────────────────
  const radarData = (cvResult?.skills ?? []).map((s) => ({
    skill: s.name.length > 13 ? s.name.slice(0, 12) + '…' : s.name,
    level: s.level,
    fullMark: 100,
  }));

  return (
    <div className="space-y-5 max-w-3xl">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-sm text-gray-500 dark:text-slate-400 hover:text-gray-700 dark:hover:text-slate-200 transition-colors"
      >
        <ArrowLeft size={16} /> Back
      </button>

      {/* ── CV Upload ───────────────────────────────────────────────────── */}
      <Card>
        <CardHeader
          title="CV Analysis"
          subtitle="Upload a PDF resume to auto-extract skills"
          action={
            <div className="flex items-center gap-1 text-xs text-indigo-500 dark:text-indigo-400 font-medium">
              <Sparkles size={12} /> AI-powered
            </div>
          }
        />

        {/* Drop zone */}
        <div
          onClick={() => !cvFile && fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-xl p-6 text-center transition-colors ${
            cvFile
              ? 'border-indigo-300 dark:border-indigo-700 bg-indigo-50/50 dark:bg-indigo-900/10'
              : 'border-gray-200 dark:border-slate-600 hover:border-indigo-400 dark:hover:border-indigo-500 cursor-pointer'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,application/pdf"
            className="hidden"
            onChange={handleFileChange}
          />

          {!cvFile ? (
            <>
              <FileText size={30} className="mx-auto text-gray-300 dark:text-slate-600 mb-2" />
              <p className="text-sm text-gray-500 dark:text-slate-400">Click to upload a PDF resume</p>
              <p className="text-xs text-gray-400 dark:text-slate-500 mt-1">Max 5 MB · PDF only</p>
            </>
          ) : (
            <div className="flex items-center justify-center gap-2 text-sm text-gray-700 dark:text-slate-300">
              <FileText size={16} className="text-indigo-500 flex-shrink-0" />
              <span className="truncate max-w-xs">{cvFile.name}</span>
              <button
                type="button"
                onClick={clearCv}
                className="text-gray-400 hover:text-red-400 transition-colors flex-shrink-0"
              >
                <X size={14} />
              </button>
            </div>
          )}
        </div>

        {/* Loading */}
        {cvLoading && (
          <div className="flex items-center gap-2.5 mt-4 text-sm text-gray-500 dark:text-slate-400">
            <Spinner size="sm" />
            Analyzing CV with Groq AI…
          </div>
        )}

        {/* Error */}
        {cvError && !cvLoading && (
          <div className="mt-4 flex items-start gap-2 p-3 bg-red-50 dark:bg-red-900/20 rounded-lg">
            <XCircle size={16} className="text-red-500 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-red-600 dark:text-red-400">{cvError}</p>
          </div>
        )}

        {/* Not a CV */}
        {cvResult && !cvResult.isCv && !cvLoading && (
          <div className="mt-4 flex items-start gap-2 p-3 bg-amber-50 dark:bg-amber-900/20 rounded-lg">
            <XCircle size={16} className="text-amber-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-amber-700 dark:text-amber-400">Not recognized as a CV</p>
              {cvResult.reason && (
                <p className="text-xs text-amber-600 dark:text-amber-500 mt-0.5">{cvResult.reason}</p>
              )}
            </div>
          </div>
        )}

        {/* CV detected — summary + radar chart */}
        {cvResult?.isCv && !cvLoading && (
          <div className="mt-4 space-y-4">
            {/* Success banner */}
            <div className="flex items-start gap-2 p-3 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg">
              <CheckCircle size={16} className="text-emerald-500 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-emerald-700 dark:text-emerald-400">CV detected — skills extracted</p>
                {cvResult.summary && (
                  <p className="text-xs text-emerald-600 dark:text-emerald-500 mt-0.5 leading-relaxed">
                    {cvResult.summary}
                  </p>
                )}
              </div>
            </div>

            {/* Radar chart */}
            {radarData.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-gray-400 dark:text-slate-500 uppercase tracking-wide mb-1">
                  Skills Radar
                </p>
                <ResponsiveContainer width="100%" height={300}>
                  <RadarChart data={radarData} margin={{ top: 10, right: 30, bottom: 10, left: 30 }}>
                    <PolarGrid stroke={getGridColor()} />
                    <PolarAngleAxis
                      dataKey="skill"
                      tick={{ ...getAxisTickStyle(), fontSize: 11 }}
                    />
                    <PolarRadiusAxis
                      angle={90}
                      domain={[0, 100]}
                      tick={{ ...getAxisTickStyle(), fontSize: 9 }}
                      tickCount={4}
                    />
                    <Radar
                      name="Level"
                      dataKey="level"
                      stroke="#6366f1"
                      fill="#6366f1"
                      fillOpacity={0.25}
                      strokeWidth={2}
                    />
                    <Tooltip
                      formatter={(v: number) => [`${v}/100`, 'Proficiency']}
                      contentStyle={{
                        background: 'var(--tooltip-bg, #fff)',
                        border: '1px solid #e2e8f0',
                        borderRadius: '10px',
                        fontSize: '12px',
                      }}
                    />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        )}
      </Card>

      {/* ── Employee Form ────────────────────────────────────────────────── */}
      <Card>
        <CardHeader title="Add New Employee" subtitle="Create a user account and employee profile" />
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 mt-4">

          {/* Account */}
          <div>
            <p className="text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wide mb-3">Account</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input label="Email" type="email" placeholder="employee@company.com" error={errors.email?.message} {...register('email')} />
              <Input label="Password" type="password" placeholder="Min. 8 characters" error={errors.password?.message} {...register('password')} />
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-gray-700 dark:text-slate-300">Role</label>
                <select className={fieldClass} {...register('role')}>
                  <option value="employee">Employee</option>
                  <option value="manager">Manager</option>
                </select>
              </div>
            </div>
          </div>

          {/* Personal Info */}
          <div>
            <p className="text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wide mb-3">Personal Info</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input label="First Name" placeholder="John" error={errors.firstName?.message} {...register('firstName')} />
              <Input label="Last Name" placeholder="Doe" error={errors.lastName?.message} {...register('lastName')} />
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-gray-700 dark:text-slate-300">Gender</label>
                <select className={fieldClass} {...register('gender')}>
                  <option value="">— Optional —</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <Input label="Date of Birth" type="date" error={errors.dateOfBirth?.message} {...register('dateOfBirth')} />
              <Input label="Phone" type="tel" placeholder="+1 555 000 0000" error={errors.phone?.message} {...register('phone')} />
            </div>
          </div>

          {/* Employment */}
          <div>
            <p className="text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wide mb-3">Employment</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-gray-700 dark:text-slate-300">
                  Department <span className="text-red-500">*</span>
                </label>
                <select className={`${fieldClass} ${errors.department ? 'border-red-400' : ''}`} {...register('department')}>
                  <option value="">Select department</option>
                  {DEPARTMENTS.map((d) => <option key={d} value={d}>{d}</option>)}
                </select>
                {errors.department && <p className="text-xs text-red-500">{errors.department.message}</p>}
              </div>
              <Input label="Position *" placeholder="Software Engineer" error={errors.position?.message} {...register('position')} />
              <Input label="Hire Date *" type="date" error={errors.hireDate?.message} {...register('hireDate')} />
              <Input label="Monthly Salary *" type="number" min={0} placeholder="0" error={errors.salary?.message} {...register('salary')} />
              <Input label="Annual Leave Balance (days)" type="number" min={0} placeholder="20" error={errors.annualLeaveBalance?.message} {...register('annualLeaveBalance')} />
              <Input label="Sick Leave Balance (days)" type="number" min={0} placeholder="10" error={errors.sickLeaveBalance?.message} {...register('sickLeaveBalance')} />
            </div>
          </div>

          {/* Skills */}
          <div>
            <p className="text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wide mb-3">
              Skills
              {skills.length > 0 && cvResult?.isCv && (
                <span className="ml-2 normal-case font-normal text-indigo-500 dark:text-indigo-400">
                  ✦ auto-filled from CV
                </span>
              )}
            </p>
            <div className="flex gap-2">
              <input
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addSkill(); } }}
                placeholder="Type a skill and press Enter…"
                className={fieldClass}
              />
              <Button type="button" size="sm" variant="secondary" onClick={addSkill}>
                Add
              </Button>
            </div>
            {skills.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-2">
                {skills.map((s) => (
                  <span
                    key={s}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 rounded-full ring-1 ring-indigo-200 dark:ring-indigo-700"
                  >
                    {s}
                    <button
                      type="button"
                      onClick={() => removeSkill(s)}
                      className="hover:text-red-500 dark:hover:text-red-400 transition-colors"
                    >
                      <X size={10} />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="flex justify-end gap-3 pt-2 border-t border-gray-100 dark:border-slate-700">
            <Button type="button" variant="secondary" onClick={() => navigate(-1)}>Cancel</Button>
            <Button type="submit" loading={isPending}>Create Employee</Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
