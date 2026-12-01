export const dynamic = 'force-dynamic';
const { successResponse, errorResponse } = require("../../../../../lib/api-response");
const { findOutageById } = require("../../../../../repositories/outage.repository");
const { serializePublicOutage } = require("../../../../../serializers/outage.serializer");
const { NotFoundError } = require("../../../../../lib/errors");

export async function GET(request, { params }) {
  try {
    const { id } = params;
    const outage = await findOutageById(id);

    if (!outage) {
      throw new NotFoundError('Outage not found');
    }

    return successResponse(
      serializePublicOutage(outage),
      'Outage details retrieved successfully'
    );
  } catch (error) {
    return errorResponse(error);
  }
}
