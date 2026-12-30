import type { PrismaClient, OrderStatus } from "@prisma/client";
import type { ComponentProps } from "react";
import type { AdminDashboardClient } from "@/components/admin/admin-dashboard-client";

type Overview = Omit<
  ComponentProps<typeof AdminDashboardClient>,
  "isAdmin" | "stats"
> & {
  counts: { status: OrderStatus; _count: number }[];
  orderCount: number;
  revenue: number;
  outstanding: number;
  inquiryCount: number;
  customers: number;
  today: number;
};

// One statement keeps the cards and lists on the same snapshot. Never cache
// the result across requests, since the dashboard includes customer data.
export async function getOverview(db: PrismaClient): Promise<Overview> {
  const [row] = await db.$queryRaw<Overview[]>`
    WITH totals AS (
      SELECT status, count(*) AS n,
        count(*) FILTER (WHERE created_at >=
          (date_trunc('day',now() AT TIME ZONE 'Asia/Kolkata') AT TIME ZONE 'Asia/Kolkata') AT TIME ZONE 'UTC') AS today,
        sum(total_amount) FILTER (WHERE payment_status='CAPTURED') AS paid,
        sum(total_amount) FILTER (WHERE payment_status IN ('PENDING','FAILED','AUTHORIZED')
          AND status NOT IN ('CANCELLED','REFUNDED','RETURNED')) AS due
      FROM orders GROUP BY status
    )
    SELECT coalesce(sum(n),0)::int AS "orderCount",
      coalesce(sum(today),0)::int AS today,
      coalesce(sum(paid),0)::float8 AS revenue,
      coalesce(sum(due),0)::float8 AS outstanding,
      coalesce(json_agg(json_build_object('status',status,'_count',n) ORDER BY status),'[]') AS counts,
      (SELECT count(*)::int FROM users WHERE role='CUSTOMER') AS customers,
      (SELECT count(*)::int FROM booking_inquiries) AS "inquiryCount",
      coalesce((SELECT json_agg(r) FROM (
        SELECT id,order_number AS "orderNumber",customer_name AS "customerName",
          total_amount AS "totalAmount",status FROM orders ORDER BY created_at DESC LIMIT 5
      ) r),'[]') AS orders,
      coalesce((SELECT json_agg(r) FROM (
        SELECT p.id,p.name,p.slug,p.price,p.compare_at_price AS "compareAtPrice",
          p.is_active AS "isActive",c.name AS "categoryName",
          (select json_build_object('name',coalesce(v.name,'Standard'),'stock',s.quantity-s.reserved_quantity,'threshold',s.low_stock_threshold)
           from inventory s left join product_variants v on s.variant_id=v.id
           where p.id=s.product_id and coalesce(v.is_active,true) and s.quantity-s.reserved_quantity<=s.low_stock_threshold
           order by s.quantity-s.reserved_quantity limit 1) AS "lowOption",
          coalesce(i.stock,0) AS stock,coalesce(i.threshold,10) AS "lowStockThreshold"
        FROM products p JOIN product_categories c ON c.id=p.category_id
        LEFT JOIN (SELECT product_id,sum(quantity-reserved_quantity) AS stock,
          (array_agg(low_stock_threshold ORDER BY id))[1] AS threshold
          FROM inventory GROUP BY product_id) i ON i.product_id=p.id
        ORDER BY p.created_at DESC
      ) r),'[]') AS products,
      coalesce((SELECT json_agg(r) FROM (
        SELECT id,name FROM product_categories ORDER BY sort_order
      ) r),'[]') AS categories,
      coalesce((SELECT json_agg(r) FROM (
        SELECT id,reference_code AS "referenceCode",full_name AS "fullName",email,
          pilgrimage_type AS "pilgrimageType",departure_city AS "departureCity",
          traveler_count AS "travelerCount",status
        FROM booking_inquiries ORDER BY created_at DESC LIMIT 50
      ) r),'[]') AS inquiries,
      coalesce((SELECT json_agg(r) FROM (
        SELECT id,name,pilgrimage_type AS "pilgrimageType",price_per_person AS "pricePerPerson",
          seats_available AS "seatsAvailable",is_active AS "isActive"
        FROM travel_packages ORDER BY created_at DESC
      ) r),'[]') AS packages
    FROM totals
  `;
  return row;
}
