import Groq from 'groq-sdk';
import pdfParse from 'pdf-parse';
import { User } from '../users/user.model';
import { EmployeeProfile } from './employee.model';
import { employeeRepository } from './employee.repository';
import { ApiError } from '../../utils/ApiError';
import { generateEmployeeCode } from '../../utils/employeeCode';
import { CreateEmployeeInput, UpdateEmployeeInput } from './employee.schema';
import { env } from '../../config/env';

export const employeeService = {
  async getAll(query: Record<string, unknown>, requestUser: { userId: string; role: string }) {
    if (requestUser.role === 'manager') {
      query.managerId = requestUser.userId;
    }
    return employeeRepository.findAll(query);
  },

  async getById(id: string, requestUser: { userId: string; role: string }) {
    const employee = await employeeRepository.findById(id);
    if (!employee) throw new ApiError(404, 'Employee not found');

    if (requestUser.role === 'employee') {
      const self = await employeeRepository.findByUserId(requestUser.userId);
      if (!self || self._id.toString() !== id) throw new ApiError(403, 'Not authorized');
    }

    return employee;
  },

  async create(input: CreateEmployeeInput) {
    const existing = await User.findOne({ email: input.email });
    if (existing) throw new ApiError(409, 'Email already in use');

    const user = await User.create({
      email: input.email,
      password: input.password,
      role: input.role,
    });

    const employeeCode = await generateEmployeeCode();

    return EmployeeProfile.create({
      userId: user._id,
      managerId: input.managerId || undefined,
      employeeCode,
      firstName: input.firstName,
      lastName: input.lastName,
      gender: input.gender,
      dateOfBirth: input.dateOfBirth ? new Date(input.dateOfBirth) : undefined,
      phone: input.phone,
      department: input.department,
      position: input.position,
      hireDate: new Date(input.hireDate),
      salary: input.salary,
      skills: input.skills,
      annualLeaveBalance: input.annualLeaveBalance,
      sickLeaveBalance: input.sickLeaveBalance,
    });
  },

  async update(id: string, input: UpdateEmployeeInput) {
    const employee = await employeeRepository.update(id, input);
    if (!employee) throw new ApiError(404, 'Employee not found');
    return employee;
  },

  async analyzeCv(buffer: Buffer) {
    if (!env.GROQ_API_KEY || env.GROQ_API_KEY === 'your_groq_api_key_here') {
      throw new ApiError(503, 'AI features are not configured. Set GROQ_API_KEY on the server.');
    }

    let text: string;
    try {
      const parsed = await pdfParse(buffer);
      text = (parsed.text as string).trim();
    } catch {
      throw new ApiError(400, 'Failed to parse PDF. Make sure it is a valid text-based PDF.');
    }

    if (text.length < 80) {
      return { isCv: false, reason: 'Document is empty or contains only images.', skills: [], summary: '' };
    }

    const truncated = text.slice(0, 4000);

    const groqClient = new Groq({ apiKey: env.GROQ_API_KEY });

    const completion = await groqClient.chat.completions.create({
      model: 'llama-3.1-8b-instant',
      messages: [
        {
          role: 'system',
          content: 'You are an HR assistant that analyzes documents. Always respond with valid JSON only, no markdown.',
        },
        {
          role: 'user',
          content: `Analyze this document and return a JSON object with exactly these fields:
- "isCv": boolean — true only if this is clearly a professional CV or resume
- "reason": string — one sentence explaining your decision
- "skills": array of {"name": string, "level": number} — extract 5 to 8 key technical or professional skills, estimate level 0-100 from context (years of experience, project complexity, certifications)
- "summary": string — 2-sentence professional summary of the candidate (empty string if not a CV)

Document text:
${truncated}`,
        },
      ],
      max_tokens: 600,
      temperature: 0.2,
      response_format: { type: 'json_object' },
    });

    const content = completion.choices[0]?.message?.content ?? '{}';

    try {
      const result = JSON.parse(content);
      return {
        isCv: Boolean(result.isCv),
        reason: String(result.reason ?? ''),
        skills: (Array.isArray(result.skills) ? result.skills : [])
          .slice(0, 8)
          .map((s: { name?: string; level?: number }) => ({
            name: String(s.name ?? '').trim(),
            level: Math.min(100, Math.max(0, Number(s.level ?? 50))),
          }))
          .filter((s: { name: string }) => s.name.length > 0),
        summary: String(result.summary ?? ''),
      };
    } catch {
      throw new ApiError(500, 'Failed to parse AI response.');
    }
  },
};
