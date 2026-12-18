export type Role = 'employee' | 'manager';
export type Permission = 'kb.manage' | 'kb.publish' | 'employees.manage' | 'system.configure' | 'integrations.manage';
export type Profile = { id: string; role: Role; permissions: Permission[]; groups: string[]; teamIds: string[]; active: boolean };
export type ArticleAccess = { status: 'draft'|'review'|'published'|'archived'; visibility: 'company'|'restricted'; roles: Role[]; groups: string[] };
// Pure policy specification only. No browser function is a security boundary.
export function canReadArticle(profile: Profile, article: ArticleAccess): boolean {
  if (!profile.active || article.status !== 'published') return false;
  return article.visibility === 'company' || (article.roles.includes(profile.role) || (profile.role === 'manager' && article.roles.includes('employee'))) || article.groups.some(g => profile.groups.includes(g));
}
export function canSupervise(profile: Profile, teamId: string): boolean { return profile.active && profile.role === 'manager' && profile.teamIds.includes(teamId); }
export function hasPermission(profile: Profile, permission: Permission): boolean { return profile.active && profile.permissions.includes(permission); }
