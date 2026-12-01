export const dynamic = 'force-dynamic';
const { successResponse, errorResponse } = require("../../../../../lib/api-response");
const { requireAuthContext } = require("../../../../../lib/request-context");
const { assertRole, ROLES } = require("../../../../../lib/permissions");
const {
  createPlannedOutageSchema,
  createEmergencyOutageSchema,
} = require("../../../../../validators/outage.validator");
const {
  createPlannedOutage,
  createEmergencyOutage,
  findOutages,
} = require("../../../../../services/outage.service");
const { serializeEmployeeOutage } = require("../../../../../serializers/outage.serializer");
const { ValidationError } = require("../../../../../lib/errors");

export async function GET(request) {
  try {
    const reqCtx = await requireAuthContext(request);
    assertRole(reqCtx.user, ROLES.SUPER_ADMIN, ROLES.DEPARTMENT_ADMIN, ROLES.EMPLOYEE);

    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search') || '';
    const status = searchParams.get('status') || null;
    const outageType = searchParams.get('outageType') || null;
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = Math.min(parseInt(searchParams.get('limit') || '20', 10), 100);

    // Employees and Dept Admins are scoped to their department
    const departmentId =
      reqCtx.user.role === ROLES.SUPER_ADMIN
        ? searchParams.get('departmentId') || null
        : reqCtx.user.departmentId;

    const result = await findOutages({
      search,
      status,
      outageType,
      departmentId,
      page,
      limit,
    });

    return successResponse(
      result.items.map(serializeEmployeeOutage),
      'Employee outages retrieved',
      200,
      {
        page: result.page,
        limit: result.limit,
        total: result.total,
        totalPages: result.totalPages,
      }
    );
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request) {
  try {
    const reqCtx = await requireAuthContext(request);
    assertRole(reqCtx.user, ROLES.SUPER_ADMIN, ROLES.DEPARTMENT_ADMIN, ROLES.EMPLOYEE);

    const body = await request.json();
    const outageType = body.outageType;

    let outage;
    if (outageType === 'PLANNED') {
      const validated = createPlannedOutageSchema.parse(body);
      outage = await createPlannedOutage(validated, reqCtx.user, reqCtx);
    } else if (outageType === 'EMERGENCY') {
      const validated = createEmergencyOutageSchema.parse(body);
      outage = await createEmergencyOutage(validated, reqCtx.user, reqCtx);
    } else {
      throw new ValidationError('Invalid outageType. Must be PLANNED or EMERGENCY.');
    }

    return successResponse(
      serializeEmployeeOutage(outage),
      'Outage created and published successfully',
      201
    );
  } catch (error) {
    return errorResponse(error);
  }
}
