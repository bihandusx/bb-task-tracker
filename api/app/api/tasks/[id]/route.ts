import { NextResponse } from "next/server";
import { supabaseForRequest } from "@/lib/supabase";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, { params }: Ctx) {
  const supabase = supabaseForRequest(req);
  if (!supabase) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const body = await req.json().catch(() => null);
  if (typeof body?.done !== "boolean") {
    return NextResponse.json({ error: "done must be true or false" }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("tasks")
    .update({ done: body.done })
    .eq("id", id)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: "Task not found" }, { status: 404 });
  }
  return NextResponse.json(data);
}

export async function DELETE(req: Request, { params }: Ctx) {
  const supabase = supabaseForRequest(req);
  if (!supabase) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const { error } = await supabase.from("tasks").delete().eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
  return new NextResponse(null, { status: 204 });
}