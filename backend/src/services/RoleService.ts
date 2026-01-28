import { AppDataSource } from '../config/database';
import { Role } from '../models/Role';
import { RoleMember } from '../models/RoleMember';
import { User } from '../models/User';

export class RoleService {
  private roleRepository = AppDataSource.getRepository(Role);
  private roleMemberRepository = AppDataSource.getRepository(RoleMember);
  private userRepository = AppDataSource.getRepository(User);

  /**
   * Create a new role
   */
  async createRole(
    name: string,
    description: string | undefined,
    createdBy: string
  ): Promise<Role> {
    const existingRole = await this.roleRepository.findOne({ where: { name } });
    if (existingRole) {
      throw new Error(`Role with name "${name}" already exists`);
    }

    const role = this.roleRepository.create({
      name,
      description,
      created_by: createdBy,
      is_system: false,
    });

    return await this.roleRepository.save(role);
  }

  /**
   * Add a user to a role
   */
  async addUserToRole(
    roleId: string,
    userEmail: string,
    assignedBy: string
  ): Promise<RoleMember> {
    const role = await this.roleRepository.findOne({ where: { id: roleId } });
    if (!role) {
      throw new Error('Role not found');
    }

    const user = await this.userRepository.findOne({ where: { email: userEmail } });
    if (!user) {
      throw new Error('User not found');
    }

    const existingMember = await this.roleMemberRepository.findOne({
      where: { role_id: roleId, user_email: userEmail },
    });
    if (existingMember) {
      throw new Error('User is already a member of this role');
    }

    const roleMember = this.roleMemberRepository.create({
      role_id: roleId,
      user_email: userEmail,
      assigned_by: assignedBy,
    });

    return await this.roleMemberRepository.save(roleMember);
  }

  /**
   * Remove a user from a role
   */
  async removeUserFromRole(roleId: string, userEmail: string): Promise<void> {
    const roleMember = await this.roleMemberRepository.findOne({
      where: { role_id: roleId, user_email: userEmail },
    });

    if (!roleMember) {
      throw new Error('User is not a member of this role');
    }

    await this.roleMemberRepository.remove(roleMember);
  }

  /**
   * Get all users in a role
   */
  async getUsersByRole(roleId: string): Promise<User[]> {
    const roleMembers = await this.roleMemberRepository.find({
      where: { role_id: roleId },
      relations: ['user'],
    });

    return roleMembers.map((member) => member.user);
  }

  /**
   * Get all roles for a user
   */
  async getRolesByUser(userEmail: string): Promise<Role[]> {
    const roleMembers = await this.roleMemberRepository.find({
      where: { user_email: userEmail },
      relations: ['role'],
    });

    return roleMembers.map((member) => member.role);
  }

  /**
   * Get role by ID
   */
  async getRoleById(roleId: string): Promise<Role | null> {
    return await this.roleRepository.findOne({ where: { id: roleId } });
  }

  /**
   * Get all roles
   */
  async getAllRoles(): Promise<Role[]> {
    return await this.roleRepository.find();
  }
}
