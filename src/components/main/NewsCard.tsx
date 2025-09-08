"use client";

import { getNotice } from "@/api/mainApi";
import { useState, useEffect } from "react";

interface News {
  id: number;
  title: string;
  content: string;
  date: string;
}

const NewsCard = () => {
  const [data, setData] = useState<News[]>([]);

  useEffect(() => {
    const fetchNews = async () => {
      try {
        const data = await getNotice();
        setData(data);
      } catch (err) {
        console.error(err);
      }
    };

    fetchNews();
  }, []);

  return (
    <div className="w-full h-fit bg-primary-300 text-primary-100 rounded-md p-4 md:p-6 lg:p-10 flex flex-col justify-between">
      <h2 className="font-sansBold text-base md:text-xl lg:text-2xl">
        최신 소식
      </h2>
      <div className="font-body mt-4 flex flex-col justify-between flex-grow">
        {data?.map((news: News, index: number) => (
          <div key={news.id}>
            <p className="text-xs text-primary-200">{news.date}</p>
            <div className="text-sm truncate block w-full">{news.title}</div>
            {index < 2 && <hr className="border-t border-primary-200 my-4" />}
          </div>
        ))}
      </div>
    </div>
  );
};

export default NewsCard;
