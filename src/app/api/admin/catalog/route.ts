import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/auth";
import { updateExtra, updateSuitePricing } from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function PATCH(request: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Accès réservé." }, { status: 401 });
  }

  let body: {
    kind?: string;
    id?: number;
    basePrice?: number;
    inventory?: number;
    active?: boolean;
    price?: number;
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Requête illisible." }, { status: 400 });
  }

  const id = Number(body.id);
  if (!Number.isInteger(id)) {
    return NextResponse.json({ error: "Identifiant invalide." }, { status: 400 });
  }

  try {
    if (body.kind === "suite") {
      const updated = await updateSuitePricing(id, {
        basePrice: body.basePrice,
        inventory: body.inventory,
        active: body.active,
      });
      if (!updated) {
        return NextResponse.json({ error: "Aucune modification appliquée." }, { status: 400 });
      }
      return NextResponse.json({ suite: updated });
    }

    if (body.kind === "extra") {
      const updated = await updateExtra(id, {
        price: body.price,
        active: body.active,
      });
      if (!updated) {
        return NextResponse.json({ error: "Aucune modification appliquée." }, { status: 400 });
      }
      return NextResponse.json({ extra: updated });
    }

    return NextResponse.json({ error: "Type inconnu." }, { status: 400 });
  } catch (error) {
    console.error("PATCH /api/admin/catalog", error);
    return NextResponse.json({ error: "Mise à jour impossible." }, { status: 500 });
  }
}
