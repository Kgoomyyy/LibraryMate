import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";




export async function POST(req: NextRequest) {
  try {
    console.log("BOOK UPLOAD API CALLED");

    const formData = await req.formData();

    const title = formData.get("title");
    const author = formData.get("author");
    const pdfFile = formData.get("file");
    const coverFile = formData.get("cover");

    if (
      typeof title !== "string" ||
      typeof author !== "string" ||
      !(pdfFile instanceof File) ||
      !(coverFile instanceof File)
    ) {
      return NextResponse.json(
        { error: "Please provide the title, author, PDF and cover image." },
        { status: 400 }
      );
    }

    // Upload PDF
    const pdfName = `pdf-${Date.now()}-${pdfFile.name}`;

    console.log("Uploading PDF...");

    const { data: pdfUpload, error: pdfError } =
      await supabase.storage
        .from("books")
        .upload(pdfName, pdfFile, {
          contentType: "application/pdf",
          upsert: false,
        });

    if (pdfError) {
      console.error("PDF UPLOAD ERROR:", pdfError);

      return NextResponse.json(
        { error: `PDF upload failed: ${pdfError.message}` },
        { status: 500 }
      );
    }

    console.log("PDF uploaded:", pdfUpload.path);

    // Upload cover image
    const coverName = `cover-${Date.now()}-${coverFile.name}`;

    console.log("Uploading cover...");

    const { data: coverUpload, error: coverError } =
      await supabase.storage
        .from("IMAGES")
        .upload(coverName, coverFile, {
          contentType: coverFile.type,
          upsert: false,
        });

    if (coverError) {
      console.error("COVER UPLOAD ERROR:", coverError);

      // Clean up PDF if cover upload fails
      await supabase.storage
        .from("books")
        .remove([pdfUpload.path]);

      return NextResponse.json(
        { error: `Cover upload failed: ${coverError.message}` },
        { status: 500 }
      );
    }

    console.log("Cover uploaded:", coverUpload.path);

    // Insert book into database
    const { error: dbError } = await supabase
      .from("books")
      .insert({
        title,
        author,
        status: "available",
        file_path: pdfUpload.path,
        cover_url: coverUpload.path,
      });

    if (dbError) {
      console.error("DATABASE INSERT ERROR:", dbError);

      await supabase.storage.from("books").remove([pdfUpload.path]);
      await supabase.storage.from("IMAGES").remove([coverUpload.path]);

      return NextResponse.json(
        { error: `Database insert failed: ${dbError.message}` },
        { status: 500 }
      );
    }

    console.log("BOOK ADDED SUCCESSFULLY");

    return NextResponse.json({ success: true });

  } catch (err) {
    console.error("BOOK API ERROR:", err);

    return NextResponse.json(
      {
        error: err instanceof Error ? err.message : "Unknown server error",
      },
      { status: 500 }
    );
  }
}


export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);

  const search = searchParams.get("search") || "";
  const page = Number(searchParams.get("page") || "1");
  const limit = 8;

  const from = (page - 1) * limit;
  const to = from + limit - 1;

  let query = supabase
    .from("books")
    .select("*", { count: "exact" })
    .range(from, to)
    .order("id", { ascending: false });

  if (search) {
    query = query.or(`title.ilike.%${search}%,author.ilike.%${search}%`);
  }

  const { data, error, count } = await query;

  if (error) return NextResponse.json({ error: error.message });

  return NextResponse.json({
    books: data,
    totalPages: Math.ceil((count || 0) / limit),
  });
}