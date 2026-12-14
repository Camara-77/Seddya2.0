import Image from "next/image";

export function Logo() {
  return (
    <span className="flex min-h-11 items-center gap-2">
      <Image src="/logo-seddya.png" alt="Seddya" width={81} height={24} className="h-6 w-auto" />
      <span className="rounded-full bg-fond-doux px-2 text-xs font-medium text-encre-douce">Back-office</span>
    </span>
  );
}
