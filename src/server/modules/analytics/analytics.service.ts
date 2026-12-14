import { collections } from "@/lib/db";
import { completeFinishedRentals } from "../bookings/bookings.service";

const bookings = () => collections.bookings();

async function sumAmount(match: Record<string, unknown>) {
  const [row] = await bookings()
    .aggregate([{ $match: match }, { $group: { _id: null, total: { $sum: "$totalAmount" } } }])
    .toArray();
  return row?.total ?? 0;
}

function monthLabel(ym: string) {
  const [year, month] = ym.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, 1)).toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

// Last 12 months
function since() {
  const d = new Date();
  d.setUTCMonth(d.getUTCMonth() - 11, 1);
  d.setUTCHours(0, 0, 0, 0);
  return d;
}

export async function ownerAnalytics(ownerId: string) {
  await completeFinishedRentals();

  const [totalListed, completedRentals, totalEarnings, monthly] = await Promise.all([
    collections.equipment().countDocuments({ ownerId }),
    bookings().countDocuments({ ownerId, bookingStatus: "completed" }),
    sumAmount({ ownerId, paymentStatus: "paid", bookingStatus: { $in: ["confirmed", "completed"] } }),
    bookings()
      .aggregate([
        { $match: { ownerId, paymentStatus: "paid", paidAt: { $gte: since() } } },
        { $group: { _id: { $dateToString: { format: "%Y-%m", date: "$paidAt" } }, earnings: { $sum: "$totalAmount" } } },
        { $sort: { _id: 1 } },
      ])
      .toArray(),
  ]);

  return {
    totalListed,
    completedRentals,
    totalEarnings,
    monthlyEarnings: monthly.map((m) => ({ month: monthLabel(m._id as string), earnings: m.earnings })),
  };
}

export async function adminAnalytics() {
  await completeFinishedRentals();

  const [totalUsers, totalEquipment, totalBookings, pendingApprovals, completedRentals, totalRevenue, monthly] =
    await Promise.all([
      collections.users().countDocuments(),
      collections.equipment().countDocuments(),
      bookings().countDocuments(),
      collections.equipment().countDocuments({ status: "pending" }),
      bookings().countDocuments({ bookingStatus: "completed" }),
      sumAmount({ paymentStatus: "paid" }),
      bookings()
        .aggregate([
          { $match: { createdAt: { $gte: since() } } },
          { $group: { _id: { $dateToString: { format: "%Y-%m", date: "$createdAt" } }, bookings: { $sum: 1 } } },
          { $sort: { _id: 1 } },
        ])
        .toArray(),
    ]);

  return {
    totalUsers,
    totalEquipment,
    totalBookings,
    pendingApprovals,
    completedRentals,
    totalRevenue,
    monthlyBookings: monthly.map((m) => ({ month: monthLabel(m._id as string), bookings: m.bookings })),
  };
}
