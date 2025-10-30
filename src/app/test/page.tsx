"use client";

import React, { useEffect, useState } from "react";
import { getIdentityDetail } from "@/api/detailAPI";
import { useQuery } from "@tanstack/react-query";
import { MAIN_KEYS } from "@/constants/queryKeys";
import { getYoutube } from "@/api/mainApi";
import { IdentityDetail } from "@/interfaces/identityDetail";

const TestPage = () => {
  interface ApiError {
    message: string;
    status?: number;
  }

  const [identityData, setIdentityData] = useState<IdentityDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<ApiError | null>(null);
  const [videoId, setVideoId] = useState<string>("");

  const { data } = useQuery({
    queryKey: MAIN_KEYS.youtube,
    queryFn: getYoutube,
    staleTime: 1000 * 60 * 30,
    refetchOnWindowFocus: false,
    placeholderData: {
      videoId: "HTRQgFYCXHY", // 기본값 설정
    },
  });

  useEffect(() => {
    const fetchYoutube = async () => {
      try {
        const data = await getYoutube();
        setVideoId(data.videoId);
      } catch (err) {
        if (err instanceof Error) {
          setError({ message: err.message });
        } else {
          setError({ message: "An unknown error occurred" });
        }
      } finally {
        setLoading(false);
      }
    };

    fetchYoutube();
  }, []);
  console.log(typeof videoId);
  console.log(typeof data?.videoId);

  useEffect(() => {
    const fetchIdentityDetail = async () => {
      try {
        const data = await getIdentityDetail(133);
        if (data) {
          setIdentityData(data);
        }
      } catch (err) {
        if (err instanceof Error) {
          setError({ message: err.message });
        } else {
          setError({ message: "An unknown error occurred" });
        }
      } finally {
        setLoading(false);
      }
    };

    fetchIdentityDetail();
  }, []);

  if (loading) {return <div>Loading...</div>;}
  if (error) {return <div>Error: {error.message}</div>;}

  return (
    <div>
      <h1>Identity Detail</h1>
      <pre>{JSON.stringify(identityData, null, 2)}</pre>
    </div>
  );
};

export default TestPage;
