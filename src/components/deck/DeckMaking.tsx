"use client";

import { getAllIdentity } from "@/api/dictionaryApi";
import SelectIdentity from "@/components/deck/SelectIdentity";
import ShowIdentity from "@/components/deck/ShowIdentity";
import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Spinner } from "@material-tailwind/react";
import ErrorMessage from "@/ui/ErrorMessage";

const DeckMaking = () => {
  const [mine, setMine] = useState<number[]>([]);
  const [isResult, setIsResult] = useState(false);

  const {
    data: identities = [],
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["allIdentity"],
    queryFn: getAllIdentity,
    staleTime: 1000 * 60 * 60 * 24, // 24시간 동안 브라우저 캐시 유지
  });

  useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("selectedIdentities");
      if (saved) {
        try {
          const ids: number[] = JSON.parse(saved);
          if (Array.isArray(ids) && ids.length > 0) {
            setMine(ids);
          }
        } catch {
          // ignore parse errors
        }
      }
    }
  }, []);

  if (isLoading)
    return (
      <div className="flex justify-center items-center h-screen">
        <Spinner className="w-8 h-8 text-primary-200" />
      </div>
    );

  if (isError) {
    return (
      <div className="text-primary-200 text-center w-full my-8">
        <ErrorMessage />
      </div>
    );
  }

  return (
    <div>
      {isResult ? (
        <ShowIdentity
          identities={identities}
          mine={mine}
          setIsResult={setIsResult}
        />
      ) : (
        <SelectIdentity
          identities={identities}
          initialSelected={mine}
          setMine={setMine}
          setIsResult={setIsResult}
        />
      )}
    </div>
  );
};

export default DeckMaking;
