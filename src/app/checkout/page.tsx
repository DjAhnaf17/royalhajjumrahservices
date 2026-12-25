import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import CheckoutForm from "./checkout-form";
export default async function CheckoutPage() {
  const user = await getCurrentUser();
  if (!user) return <CheckoutForm customer={null} />;
  const data = await prisma.user.findUniqueOrThrow({
    where: { id: user.id },
    select: {
      profile: { select: { phone: true } },
      addresses: {
        where: { country: "India" },
        select: {
          id: true,
          fullName: true,
          phone: true,
          addressLine1: true,
          addressLine2: true,
          city: true,
          state: true,
          postalCode: true,
          isDefault: true,
        },
      },
    },
  });
  return (
    <CheckoutForm
      customer={{
        email: user.email,
        fullName: user.fullName ?? "",
        phone: data.profile?.phone ?? "",
        addresses: data.addresses,
      }}
    />
  );
}
