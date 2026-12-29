import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { deleteReservation, setReservationStatus } from "@/lib/queries";

export const dynamic = "force-dynamic";

const statuses = ["en_attente", "confirmee", "annulee"] as const;
type Status = (typeof statuses)[number];

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Accès réservé." }, { status: 401 });
  }
  const { id } = await params;
  const numericId = Number(id);
  if (!Number.isInteger(numericId)) {
    return NextResponse.json({ error: "Identifiant invalide." }, { status: 400 });
  }

  let body: { status?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Requête illisible." }, { status: 400 });
  }

  const status = body.status as Status | undefined;
  if (!status || !statuses.includes(status)) {
    return NextResponse.json({ error: "Statut inconnu." }, { status: 400 });
  }

  const updated = await setReservationStatus(numericId, status);
  if (!updated) {
    return NextResponse.json({ error: "Réservation introuvable." }, { status: 404 });
  }
  return NextResponse.json({ reservation: updated });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Accès réservé." }, { status: 401 });
  }
  const { id } = await params;
  const numericId = Number(id);
  if (!Number.isInteger(numericId)) {
    return NextResponse.json({ error: "Identifiant invalide." }, { status: 400 });
  }
  const removed = await deleteReservation(numericId);
  if (!removed) {
    return NextResponse.json({ error: "Réservation introuvable." }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
