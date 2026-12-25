import { indiaCsv } from "@/lib/india";

export const dynamic = "force-static";

export const GET = () => new Response(indiaCsv(), {
  headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="india-cbam.csv"' },
});
