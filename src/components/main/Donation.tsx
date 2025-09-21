"use client";
import Image from "next/image";

interface DonationProps {
  type: string;
}

const Donation = ({ type }: DonationProps) => {
  return (
    <div
      onClick={() => {
        if (type === "Bread") {
          console.log("빵 많이 사주기");
          window.open("https://buymeacoffee.com/breadandsoup", "_blank");
        }
      }}
      className={`relative w-full h-full bg-[#FFDFA7] text-primary-400 font-sansBold text-sm md:text-base lg:text-lg rounded-md p-1 md:p-2 lg:p-3 flex justify-center items-center group ${
        type === "Bread" && "cursor-pointer"
      }`}
    >
      <Image
        src={
          type === "Toss"
            ? "assets/donation/Toss.png"
            : "assets/donation/BreadDonation.png"
        }
        alt="Toss Logo"
        width={96}
        height={96}
        className="mr-2 rounded object-cover
                   w-20 h-20"
      />
      <div className="relative">
        <span>{type === "Toss" ? "수프 한잔하기" : "빵 많이 사주기"}</span>
        <div className="absolute -bottom-2 left-0 w-full h-1 bg-primary-200 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 ease-out origin-left"></div>
      </div>
    </div>
  );
};

export default Donation;
