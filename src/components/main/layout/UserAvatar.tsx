import Image from "next/image";
import type { AuthUser } from "@/api/authApi";

interface UserAvatarProps {
  user: AuthUser;
}

export default function UserAvatar({ user }: UserAvatarProps) {
  return user.avatar ? (
    <Image
      src={user.avatar}
      alt=""
      width={20}
      height={20}
      className="h-5 w-5 rounded-full object-cover"
    />
  ) : (
    <div className="flex h-5 w-5 items-center justify-center rounded-full bg-primary-300 text-[10px] font-bold text-primary-100">
      {user.username[0]?.toUpperCase() ?? "?"}
    </div>
  );
}
