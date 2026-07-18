// Admin credentials
const ADMIN_CREDENTIALS = {
  username: 'admin',
  password: 'admin',
  name: 'System Administrator'
}

// Validate admin login
export function validateAdmin(username: string, password: string) {
  if (username === ADMIN_CREDENTIALS.username && password === ADMIN_CREDENTIALS.password) {
    return {
      name: ADMIN_CREDENTIALS.name
    }
  }
  return null
}