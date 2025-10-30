"use client";

import { getAllIdentity } from "@/api/dictionaryApi";
import { queryClient } from "@/api/queryClient";
import SelectIdentity from "@/components/deck/SelectIdentity";
import ShowIdentity from "@/components/deck/ShowIdentity";
import { useState, useEffect } from "react";
import type { Identity } from "@/interfaces/identity";

const DeckMaking = () => {
  const [mine, setMine] = useState<number[]>([]);
  const [isResult, setIsResult] = useState(false);

  const [data, setData] = useState<Identity[]>([]);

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

  useEffect(() => {
    const fetchIdentity = async () => {
      try {
        const data = (await getAllIdentity()) as Identity[];
        queryClient.setQueryData(["allIdentity"], data);
        setData(data);
      } catch (err) {
        console.error(err);
      }
    };

    fetchIdentity();
  }, []);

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
