export const roles = {
  guest: 'Guest',
  student: 'Student',
  staff: 'Campus staff',
  admin: 'Admin',
}
export type Role = keyof typeof roles

export function roleView(account: string | undefined, preview: Role | undefined, monitor: boolean) {
  const role = preview ?? account ?? 'guest'
  const privileged = role === 'staff' || role === 'admin'
  return {
    role,
    sampleHistory: privileged && !!preview,
    readHistory: privileged && !preview && monitor,
  }
}

export const pages = {
 overview:'Overview', monitor:'Monitor', peaks:'Peak hours', calendar:'Calendar',
 events:'Event log', users:'Users', access:'Access control', settings:'Settings', profile:'Profile'
}
export type Page = keyof typeof pages
export const pageList = Object.keys(pages) as Page[]
export const roleList = Object.keys(roles) as Role[]
export const grants: Record<Role,Page[]> = {
 guest:['overview','profile'],
 student:['overview','monitor','peaks','calendar','profile'],
 staff:['overview','monitor','peaks','calendar','profile'],
 admin:pageList
}
export function visiblePage(requested:Page,preview:Role|undefined,permissions=grants):Page {
 const allowed:Page[]=preview?permissions[preview]:['overview','monitor']
 return allowed.includes(requested)?requested:'overview'
}
