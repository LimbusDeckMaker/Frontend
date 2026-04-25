"use client";

import { useState } from "react";
import { useSession, signIn } from "next-auth/react";

interface ReviewInputProps {
  identityId: number;
  onPosted: () => void;
}

const ReviewInput = ({ identityId, onPosted }: ReviewInputProps) => {
  const [value, setValue] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { data: session } = useSession();

  const handleSubmit = async () => {
    if (!session) {
      signIn("discord");
      return;
    }
    if (!value.trim()) return;

    setSubmitting(true);
    try {
      const res = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: value.trim(), identity_id: identityId }),
      });
      if (res.ok) {
        setValue("");
        onPosted();
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex gap-2 sm:gap-3 w-full">
      <div className="flex-1 min-w-0 bg-primary-450 rounded-[5px] h-8 flex items-center px-3">
        <input
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
          placeholder={session ? "리뷰를 입력하세요" : "로그인 후 리뷰를 작성할 수 있습니다"}
          className="w-full text-primary-200 font-sans text-sm sm:text-base leading-[21.8px] bg-transparent border-none outline-none placeholder-primary-200"
          disabled={submitting}
        />
      </div>
      <button
        type="button"
        onClick={handleSubmit}
        disabled={submitting}
        className="h-8 px-3 sm:px-4 bg-primary-300 rounded-[5px] text-primary-100 font-sans text-sm sm:text-base leading-[21.8px] whitespace-nowrap flex-shrink-0 disabled:opacity-50"
      >
        {session ? "게시하기" : "로그인"}
      </button>
    </div>
  );
};

export default ReviewInput;
