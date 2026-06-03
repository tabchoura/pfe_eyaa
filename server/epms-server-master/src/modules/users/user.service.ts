import { userRepository } from './user.repository';
import { ApiError } from '../../utils/ApiError';
import { UpdateUserInput } from './user.schema';

export const userService = {
  async getAll(query: Record<string, unknown>) {
    return userRepository.findAll(query);
  },

  async getById(id: string) {
    const user = await userRepository.findById(id);
    if (!user) throw new ApiError(404, 'User not found');
    return user;
  },

  async update(id: string, data: UpdateUserInput, requesterId: string, requesterRole: string) {
    if (requesterRole === 'employee' && id !== requesterId) {
      throw new ApiError(403, 'Not authorized to update another user');
    }
    if (requesterRole !== 'admin') {
      delete (data as Record<string, unknown>).role;
      delete (data as Record<string, unknown>).isActive;
    }
    const user = await userRepository.update(id, data);
    if (!user) throw new ApiError(404, 'User not found');
    return user;
  },

  async deactivate(id: string) {
    const user = await userRepository.deactivate(id);
    if (!user) throw new ApiError(404, 'User not found');
    return user;
  },
};
