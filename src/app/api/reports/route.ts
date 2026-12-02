import { NextResponse } from "next/server"
import { getStats } from "@/lib/reports/getStats/reports"
import { getBorrowedReport } from "@/lib/reports/getBorrowedReport/reports"
import { getPaymentsPerBook } from "@/lib/reports/getPaymentsReport/reports"


export async function GET() {
  try {
    console.log("Fetching reports...");

    const stats = await getStats();
    console.log("Stats fetched:", stats);

    const borrowed = await getBorrowedReport();
    console.log("Borrowed report fetched:", borrowed);

    const payments = await getPaymentsPerBook();
    console.log("Payments report fetched:", payments);

    return NextResponse.json({
      stats,
      borrowed,
      payments,
    });

  } catch (error) {
    console.error("REPORT API ERROR:", error);

    return NextResponse.json(
      {
        error: error instanceof Error
          ? error.message
          : "Failed to fetch reports",
      },
      { status: 500 }
    );
  }
}

