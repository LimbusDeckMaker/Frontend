"use client";

import React from "react";
import { Button } from "@/ui/Button/Button";

export default function ButtonDemoPage() {
  const handleClick = () => {
    alert("버튼이 클릭되었습니다!");
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-8 p-24 bg-white">
      <h1 className="text-3xl font-bold text-gray-900">Button 컴포넌트 예시</h1>

      <div className="flex flex-col gap-4 items-center">
        <h2 className="text-xl font-semibold text-gray-700">Primary 버튼</h2>
        <Button primary label="Primary Button" onClick={handleClick} />
      </div>

      <div className="flex flex-col gap-4 items-center">
        <h2 className="text-xl font-semibold text-gray-700">
          Secondary 버튼 (기본)
        </h2>
        <Button label="Secondary Button" onClick={handleClick} />
      </div>

      <div className="flex flex-col gap-4 items-center">
        <h2 className="text-xl font-semibold text-gray-700">사이즈별 버튼</h2>
        <div className="flex gap-4 items-center">
          <Button size="small" label="Small" />
          <Button size="medium" label="Medium" />
          <Button size="large" label="Large" />
        </div>
      </div>

      <div className="flex flex-col gap-4 items-center">
        <h2 className="text-xl font-semibold text-gray-700">커스텀 배경색</h2>
        <div className="flex gap-4">
          <Button label="Green" backgroundColor="#4caf50" />
          <Button label="Red" backgroundColor="#f44336" />
        </div>
      </div>
    </main>
  );
}
