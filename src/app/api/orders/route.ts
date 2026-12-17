import { NextResponse } from "next/server";
import { parseOrderInput } from "@/lib/order-input";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "未授权" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status");

  const where =
    session.role === "admin"
      ? status
        ? { status }
        : {}
      : status
        ? { userId: session.userId, status }
        : { userId: session.userId };

  const orders = await prisma.order.findMany({
    where,
    include: {
      items: { include: { menuItem: true } },
      user: { select: { username: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(orders);
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "未授权" }, { status: 401 });
  }

  const input = parseOrderInput(await request.json().catch(() => null));
  if (!input) {
    return NextResponse.json({ error: "请检查订单内容和数量" }, { status: 400 });
  }

  const { items, note } = input;
  const menuItems = await prisma.menuItem.findMany({
    where: { id: { in: items.map((item) => item.menuItemId) }, available: true },
  });
  const menuItemMap = new Map(menuItems.map((mi) => [mi.id, mi]));

  const orderItems = [];
  let total = 0;
  for (const item of items) {
    const menuItem = menuItemMap.get(item.menuItemId);
    if (!menuItem) {
      return NextResponse.json({ error: "部分菜品已下架，请更新购物车" }, { status: 409 });
    }
    total += menuItem.price * item.quantity;
    orderItems.push({ ...item, price: menuItem.price });
  }

  const order = await prisma.order.create({
    data: {
      userId: session.userId,
      total,
      note,
      items: { create: orderItems },
    },
    include: {
      items: { include: { menuItem: true } },
    },
  });

  return NextResponse.json(order);
}
