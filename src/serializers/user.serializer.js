/**
 * Serializes user data for authenticated session context.
 * Excludes passwordHash and internal security tokens.
 */
function serializeAuthUser(user) {
  if (!user) return null;

  return {
    id: user.id,
    employeeCode: user.employeeCode,
    fullName: user.fullName,
    email: user.email,
    phone: user.phone,
    role: user.role,
    departmentId: user.departmentId,
    department: user.department
      ? {
          id: user.department.id,
          name: user.department.name,
          code: user.department.code,
        }
      : null,
    assignments: (user.assignments || []).map((asg) => ({
      id: asg.id,
      areaId: asg.areaId,
      areaName: asg.area?.name,
      cityName: asg.area?.city?.name,
      villageName: asg.area?.village?.name,
      feederId: asg.feederId,
      feederName: asg.feeder?.name,
    })),
  };
}

module.exports = {
  serializeAuthUser,
};

