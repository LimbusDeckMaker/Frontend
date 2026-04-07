"use client";

import { getAllIdentity } from "@/api/dictionaryApi";
import SelectIdentity from "@/components/deck/SelectIdentity";
import ShowIdentity from "@/components/deck/ShowIdentity";
import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";

const DeckMaking = () => {
  const [mine, setMine] = useState<number[]>([]);
  const [isResult, setIsResult] = useState(false);

  const { data = [] } = useQuery({
    queryKey: ["allIdentity"],
    queryFn: getAllIdentity,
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
          // parse 오류 시 무시
        }
      }
    }
  }, []);

  console.log(data)

  return (
    <div>
      {isResult ? (
        <ShowIdentity identities={data} mine={mine} setIsResult={setIsResult} />
      ) : (
        <SelectIdentity
          identities={data}
          initialSelected={mine}
          setMine={setMine}
          setIsResult={setIsResult}
        />
      )}
    </div>
  );
};

export default DeckMaking;

