import { supabase } from "@/lib/supabase";

export async function getBorrowedReport() {
  const { data, error } = await supabase
    .from("borrowed_books")
    .select("*")
    .limit(10);

  if (error) {
    console.log("ERROR MESSAGE:", error.message);
    console.log("ERROR CODE:", error.code);
    console.log("ERROR DETAILS:", error.details);
    console.log("ERROR HINT:", error.hint);

    console.log(
      "FULL ERROR:",
      JSON.stringify(error, Object.getOwnPropertyNames(error), 2)
    );

    throw new Error(error.message);
  }

  console.log("BORROWED BOOKS DATA:", data);

  return data || [];
}