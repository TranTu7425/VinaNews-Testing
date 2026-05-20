import { getServerSession } from "next-auth";
import { authOptions } from "@/auth";
import { redirect } from "next/navigation";
import { ProfileForm } from "@/components/profile-form";
import { Toaster } from "@/components/ui/sonner";
import { prisma } from "@/lib/prisma";

export default async function ProfilePage() {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as any)?.id;

  if (!userId) {
    redirect("/login");
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      image: true,
      birthday: true,
      gender: true,
      phone: true,
      address: true,
      education: true,
      occupation: true,
    }
  });

  if (!user) {
    redirect("/login");
  }

  return (
    <div className="container mx-auto py-10 px-4">
      <h1 className="text-3xl font-bold mb-8 text-center">Thiết lập tài khoản</h1>
      <ProfileForm user={user} />
      <Toaster position="top-center" />
    </div>
  );
}
