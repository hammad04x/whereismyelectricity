export const dynamic = 'force-dynamic';
const { successResponse, errorResponse } = require("../../../../../lib/api-response");
const { requireAuthContext } = require("../../../../../lib/request-context");
const { serializeAuthUser } = require("../../../../../serializers/user.serializer");

export async function GET(request) {
  try {
    const { user } = await requireAuthContext(request);
    return successResponse({ user: serializeAuthUser(user) }, 'User context loaded');
  } catch (error) {
    return errorResponse(error);
  }
}
