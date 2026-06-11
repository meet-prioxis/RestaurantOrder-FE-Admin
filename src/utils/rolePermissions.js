/**
 * Role-based access control configuration.
 * Maps each route path to the roles allowed to access it.
 * Roles: Admin, Manager, Waiter (matching backend UserRole enum).
 */

const ROLE_PERMISSIONS = {
  '/': ['Admin', 'Manager', 'Waiter'],
  '/orders': ['Admin', 'Manager', 'Waiter'],
  '/kitchen': ['Admin', 'Manager', 'Waiter'],
  '/tables': ['Admin', 'Manager', 'Waiter'],
  '/tables/:tableId': ['Admin', 'Manager', 'Waiter'],
  '/reports': ['Admin', 'Manager'],
  '/chatbot': ['Admin', 'Manager', 'Waiter'],
};

/**
 * Check if a given role has access to a route.
 * @param {string} role - The user's role
 * @param {string} route - The route path
 * @returns {boolean}
 */
export function hasAccess(role, route) {
  const allowedRoles = ROLE_PERMISSIONS[route];
  if (!allowedRoles) return true; // unlisted routes are open to all authenticated users
  return allowedRoles.includes(role);
}

/**
 * Get the list of allowed roles for a route.
 */
export function getAllowedRoles(route) {
  return ROLE_PERMISSIONS[route] || [];
}

export default ROLE_PERMISSIONS;
