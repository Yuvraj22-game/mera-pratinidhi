import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);

    const lat = Number(searchParams.get("lat"));
    const lon = Number(searchParams.get("lon"));

    if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
      return NextResponse.json(
        {
          error: "Valid latitude and longitude are required.",
        },
        { status: 400 }
      );
    }

    if (lat < -90 || lat > 90 || lon < -180 || lon > 180) {
      return NextResponse.json(
        {
          error: "Invalid coordinates.",
        },
        { status: 400 }
      );
    }

    const { data, error } = await supabase.rpc(
      "get_representatives_by_location",
      {
        lat,
        lon,
      }
    );

    if (error) {
      console.error("Supabase RPC error:", error);

      return NextResponse.json(
        {
          error: "Failed to find representatives.",
          details: error.message,
        },
        { status: 500 }
      );
    }

    if (!data || data.length === 0) {
      return NextResponse.json(
        {
          found: false,
          message: "No supported Delhi constituency was found for this location.",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      found: true,
      data: data[0],
    });
  } catch (error) {
    console.error("API error:", error);

    return NextResponse.json(
      {
        error: "Internal server error.",
      },
      { status: 500 }
    );
  }
}