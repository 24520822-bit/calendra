import { prisma } from "../src/config/prisma";

function getFutureDate(daysFromNow: number, hour: number, minute = 0): Date {
  const vietnamOffset = 7 * 60 * 60 * 1000;

  const vietnamDate = new Date(Date.now() + vietnamOffset);

  vietnamDate.setUTCDate(vietnamDate.getUTCDate() + daysFromNow);

  vietnamDate.setUTCHours(hour, minute, 0, 0);

  return new Date(vietnamDate.getTime() - vietnamOffset);
}

async function main() {
  console.log("Starting database seed...");

  const result = await prisma.$transaction(async (tx) => {
    await tx.user.upsert({
      where: {
        name: "Admin",
      },
      update: {},
      create: {
        name: "Admin",
      },
    });

    const existingCustomer = await tx.customer.findFirst({
      where: {
        name: "Demo Customer 01",
        phone: "0000000001",
      },
    });

    if (existingCustomer) {
      return "Demo data already exists. Seed skipped.";
    }

    const customers = [];

    for (let index = 1; index <= 5; index++) {
      const customer = await tx.customer.create({
        data: {
          name: `Demo Customer ${String(index).padStart(2, "0")}`,
          phone: String(index).padStart(10, "0"),
          note: "Synthetic demo customer",
        },
      });

      customers.push(customer);
    }

    const staff = [];

    for (let index = 1; index <= 3; index++) {
      const employee = await tx.staff.create({
        data: {
          name: `Demo Staff ${String(index).padStart(2, "0")}`,
          phone: String(100 + index).padStart(10, "0"),
        },
      });

      staff.push(employee);
    }

    await tx.appointment.createMany({
      data: [
        {
          customerId: customers[0].id,
          staffId: staff[0].id,
          title: "Initial Consultation",
          startTime: getFutureDate(1, 9),
          endTime: getFutureDate(1, 10),
          status: "pending",
        },
        {
          customerId: customers[1].id,
          staffId: staff[0].id,
          title: "Follow-up Session",
          startTime: getFutureDate(1, 10),
          endTime: getFutureDate(1, 11),
          status: "confirmed",
        },
        {
          customerId: customers[2].id,
          staffId: staff[1].id,
          title: "Customer Consultation",
          startTime: getFutureDate(1, 9),
          endTime: getFutureDate(1, 10),
          status: "confirmed",
        },
        {
          customerId: customers[3].id,
          staffId: staff[2].id,
          title: "Cancelled Consultation",
          startTime: getFutureDate(2, 14),
          endTime: getFutureDate(2, 15),
          status: "cancelled",
        },
      ],
    });

    return "Database seeded successfully";
  });

  console.log(result);
}

main()
  .catch(() => {
    console.error("Database seed failed");
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
