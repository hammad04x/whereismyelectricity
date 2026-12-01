export const dynamic = 'force-dynamic';
const { successResponse, errorResponse } = require("../../../../../lib/api-response");
const { getOutageStatistics } = require("../../../../../repositories/outage.repository");

export async function GET() {
  try {
    const stats = await getOutageStatistics();
    return successResponse(stats, 'Outage statistics retrieved successfully');
  } catch (error) {
    return errorResponse(error);
  }
}
