export const dynamic = 'force-dynamic';
const { successResponse, errorResponse } = require("../../../../../lib/api-response");
const { requireAuthContext } = require("../../../../../lib/request-context");
const { assertRole, ROLES } = require("../../../../../lib/permissions");
const { createEmployeeSchema } = require("../../../../../validators/employee.validator");
const {
  findEmployees,
  createEmployee,
} = require("../../../../../services/employee.service");

export async function GET(request) {
  try {
    const reqCtx = await requireAuthContext(request);
    assertRole(reqCtx.user, ROLES.SUPER_ADMIN, ROLES.DEPARTMENT_ADMIN);

    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search') || '';
    const role = searchParams.get('role') || null;
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = Math.min(parseInt(searchParams.get('limit') || '20', 10), 100);

    const departmentId =
      reqCtx.user.role === ROLES.SUPER_ADMIN
        ? searchParams.get('departmentId') || null
        : reqCtx.user.departmentId;

    const result = await findEmployees({
      departmentId,
      role,
      search,
      page,
      limit,
    });

    return successResponse(result.items, 'Employees list retrieved', 200, {
      page: result.page,
      limit: result.limit,
      total: result.total,
      totalPages: result.totalPages,
    });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request) {
  try {
    const reqCtx = await requireAuthContext(request);
    assertRole(reqCtx.user, ROLES.SUPER_ADMIN, ROLES.DEPARTMENT_ADMIN);

    const body = await request.json();
    const validated = createEmployeeSchema.parse(body);

    const employee = await createEmployee(validated, reqCtx.user, reqCtx);

    return successResponse(employee, 'Employee account created successfully', 201);
  } catch (error) {
    return errorResponse(error);
  }
}
